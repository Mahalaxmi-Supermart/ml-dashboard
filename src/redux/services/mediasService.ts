import axios from 'axios'
import { MEDIA_RECORD_STATUS, MEDIA_RECORD_TYPE } from '../../constants/mediaRecord'
import {
  MEDIA_ENTITY_TYPE,
  MEDIA_UPLOAD_SCOPE,
  type MediaEntityType,
  type MediaUploadScope,
} from '../../constants/mediaUpload'
import dashboardAxiosInstance from '../../services/dashboardAxiosInstance'

function isRecord(x: unknown): x is Record<string, unknown> {
  return typeof x === 'object' && x !== null
}

export interface MediaUploadUrlPayload {
  filename: string
  content_type: string
  type: MediaUploadScope
}

/** Presigned POST from `POST /medias/upload-url`. */
export interface MediaUploadUrlResult {
  upload_url: string
  /** Policy fields; the form sends all of them before the file. */
  upload_fields: Record<string, string>
  /** Largest file Spaces accepts for this upload. */
  max_bytes: number
  object_key: string
  /** Where the image is served from once uploaded; stored on the media record. */
  public_url: string
}

export interface CreateMediaPayload {
  entity_type: MediaEntityType
  entity_id: number
  type: number
  url: string
  name: string
  status: number
}

function parseUploadUrlResponse(body: unknown): MediaUploadUrlResult {
  const data = isRecord(body) ? body.data : null
  if (!isRecord(data)) throw new Error('Invalid upload URL response')
  const str = (v: unknown) => (typeof v === 'string' ? v : '')
  const fields: Record<string, string> = {}
  if (isRecord(data.upload_fields)) {
    for (const [k, v] of Object.entries(data.upload_fields)) {
      if (typeof v === 'string') fields[k] = v
    }
  }
  const result: MediaUploadUrlResult = {
    upload_url: str(data.upload_url),
    upload_fields: fields,
    max_bytes: typeof data.max_bytes === 'number' ? data.max_bytes : 0,
    object_key: str(data.object_key),
    public_url: str(data.public_url),
  }
  if (!result.upload_url || !result.object_key || !result.public_url || !fields.policy) {
    throw new Error('Invalid upload URL response')
  }
  return result
}

export async function requestMediaUploadUrl(
  payload: MediaUploadUrlPayload,
): Promise<MediaUploadUrlResult> {
  const { data } = await dashboardAxiosInstance.post<unknown>(
    '/medias/upload-url',
    payload,
  )
  return parseUploadUrlResponse(data)
}

function formatMb(bytes: number): string {
  return `${(bytes / (1024 * 1024)).toFixed(bytes < 1024 * 1024 ? 2 : 1)} MB`
}

/**
 * Uploads the file with the presigned POST: a multipart form with the policy fields first and
 * the file last. Plain axios (not the dashboard client) so it goes to Spaces, not our API.
 */
export async function uploadWithPresignedPost(upload: MediaUploadUrlResult, file: File): Promise<void> {
  if (upload.max_bytes && file.size > upload.max_bytes) {
    throw new Error(`This image is ${formatMb(file.size)}; the limit is ${formatMb(upload.max_bytes)}.`)
  }
  const form = new FormData()
  for (const [k, v] of Object.entries(upload.upload_fields)) form.append(k, v)
  form.append('file', file)
  await axios.post(upload.upload_url, form, { maxBodyLength: Infinity, maxContentLength: Infinity })
}

export async function createMediaRecord(body: CreateMediaPayload): Promise<void> {
  await dashboardAxiosInstance.post<unknown>('/medias/', body)
}

function resolveFilename(file: File): string {
  const n = file.name?.trim()
  if (n) return n
  return 'image.bin'
}

function resolveContentType(file: File): string {
  if (file.type && file.type.startsWith('image/')) return file.type
  return 'image/jpeg'
}

/** Uploads a banner image and returns its public URL (banners store the URL, not a media record). */
export async function uploadBannerImage(file: File): Promise<string> {
  const content_type = resolveContentType(file)
  const upload = await requestMediaUploadUrl({
    filename: resolveFilename(file),
    content_type,
    type: MEDIA_UPLOAD_SCOPE.BANNER,
  })
  await uploadWithPresignedPost(upload, file)
  return upload.public_url
}

export async function uploadProductImage(params: {
  productId: string
  file: File
  productName: string
}): Promise<void> {
  const { productId, file, productName } = params
  const entityId = Number.parseInt(productId, 10)
  if (!Number.isFinite(entityId) || entityId < 1) {
    throw new Error('Invalid product id')
  }

  const filename = resolveFilename(file)
  const content_type = resolveContentType(file)

  const upload = await requestMediaUploadUrl({
    filename,
    content_type,
    type: MEDIA_UPLOAD_SCOPE.PRODUCT,
  })

  await uploadWithPresignedPost(upload, file)

  await createMediaRecord({
    entity_type: MEDIA_ENTITY_TYPE.PRODUCT,
    entity_id: entityId,
    type: MEDIA_RECORD_TYPE.IMAGE,
    url: upload.public_url,
    name: productName.trim() || filename,
    status: MEDIA_RECORD_STATUS.ACTIVE,
  })
}

export async function uploadProductVariantImage(params: {
  variantId: string
  file: File
  displayName: string
}): Promise<void> {
  const { variantId, file, displayName } = params
  const entityId = Number.parseInt(variantId, 10)
  if (!Number.isFinite(entityId) || entityId < 1) {
    throw new Error('Invalid variant id')
  }

  const filename = resolveFilename(file)
  const content_type = resolveContentType(file)

  const upload = await requestMediaUploadUrl({
    filename,
    content_type,
    type: MEDIA_UPLOAD_SCOPE.PRODUCT_VARIANT,
  })

  await uploadWithPresignedPost(upload, file)

  await createMediaRecord({
    entity_type: MEDIA_ENTITY_TYPE.PRODUCT_VARIANT,
    entity_id: entityId,
    type: MEDIA_RECORD_TYPE.IMAGE,
    url: upload.public_url,
    name: displayName.trim() || filename,
    status: MEDIA_RECORD_STATUS.ACTIVE,
  })
}
