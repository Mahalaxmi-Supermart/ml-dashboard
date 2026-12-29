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

export interface MediaUploadUrlResult {
  upload_url: string
  object_key: string
  /** Where the image is served from once uploaded; stored on the media record. */
  public_url: string
  /** Extra headers the PUT must send (the public-read ACL is part of the signature). */
  upload_headers: Record<string, string>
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
  if (!isRecord(body)) throw new Error('Invalid upload URL response')
  const data = body.data
  if (!isRecord(data)) throw new Error('Invalid upload URL response')
  const uploadUrl =
    typeof data.upload_url === 'string'
      ? data.upload_url
      : typeof data.uploadUrl === 'string'
        ? data.uploadUrl
        : ''
  const objectKey =
    typeof data.object_key === 'string'
      ? data.object_key
      : typeof data.objectKey === 'string'
        ? data.objectKey
        : ''
  const publicUrl = typeof data.public_url === 'string' ? data.public_url : ''
  if (!uploadUrl || !objectKey || !publicUrl) throw new Error('Invalid upload URL response')
  const uploadHeaders: Record<string, string> = {}
  if (isRecord(data.upload_headers)) {
    for (const [k, v] of Object.entries(data.upload_headers)) {
      if (typeof v === 'string') uploadHeaders[k] = v
    }
  }
  return {
    upload_url: uploadUrl,
    object_key: objectKey,
    public_url: publicUrl,
    upload_headers: uploadHeaders,
  }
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

/**
 * PUT raw bytes to the presigned URL. Uses a plain axios call (not dashboard client)
 * so the request is not sent to the dashboard API host.
 */
export async function uploadFileToPresignedUrl(
  uploadUrl: string,
  file: File,
  contentType: string,
  extraHeaders: Record<string, string> = {},
): Promise<void> {
  await axios.put(uploadUrl, file, {
    headers: {
      ...extraHeaders,
      'Content-Type': contentType,
    },
    maxBodyLength: Infinity,
    maxContentLength: Infinity,
  })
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
  const { upload_url, public_url, upload_headers } = await requestMediaUploadUrl({
    filename: resolveFilename(file),
    content_type,
    type: MEDIA_UPLOAD_SCOPE.BANNER,
  })
  await uploadFileToPresignedUrl(upload_url, file, content_type, upload_headers)
  return public_url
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

  const { upload_url, public_url, upload_headers } = await requestMediaUploadUrl({
    filename,
    content_type,
    type: MEDIA_UPLOAD_SCOPE.PRODUCT,
  })

  await uploadFileToPresignedUrl(upload_url, file, content_type, upload_headers)

  await createMediaRecord({
    entity_type: MEDIA_ENTITY_TYPE.PRODUCT,
    entity_id: entityId,
    type: MEDIA_RECORD_TYPE.IMAGE,
    url: public_url,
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

  const { upload_url, public_url, upload_headers } = await requestMediaUploadUrl({
    filename,
    content_type,
    type: MEDIA_UPLOAD_SCOPE.PRODUCT_VARIANT,
  })

  await uploadFileToPresignedUrl(upload_url, file, content_type, upload_headers)

  await createMediaRecord({
    entity_type: MEDIA_ENTITY_TYPE.PRODUCT_VARIANT,
    entity_id: entityId,
    type: MEDIA_RECORD_TYPE.IMAGE,
    url: public_url,
    name: displayName.trim() || filename,
    status: MEDIA_RECORD_STATUS.ACTIVE,
  })
}
