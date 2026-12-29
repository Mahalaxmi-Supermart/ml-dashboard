import { Navigate, Route, Routes } from 'react-router-dom'
import { AppLayout } from '../components/layout/AppLayout'
import { DeliveryLayout } from '../components/layout/DeliveryLayout'
import { BannerEditPage } from '../pages/banners/BannerEditPage'
import { BannerNewPage } from '../pages/banners/BannerNewPage'
import { BannersPage } from '../pages/banners/BannersPage'
import { CategoriesPage } from '../pages/categories/CategoriesPage'
import { DailyEssentialsPage } from '../pages/dailyEssentials/DailyEssentialsPage'
import { CategoryEditPage } from '../pages/categories/CategoryEditPage'
import { CategoryNewPage } from '../pages/categories/CategoryNewPage'
import { OrdersPage } from '../pages/orders/OrdersPage'
import { OrderDetailPage } from '../pages/orders/OrderDetailPage'
import { CouponsPage } from '../pages/coupons/CouponsPage'
import { CouponNewPage } from '../pages/coupons/CouponNewPage'
import { CouponEditPage } from '../pages/coupons/CouponEditPage'
import { ProductEditPage } from '../pages/products/ProductEditPage'
import { ProductNewPage } from '../pages/products/ProductNewPage'
import { ProductVariantEditPage } from '../pages/products/ProductVariantEditPage'
import { ProductVariantNewPage } from '../pages/products/ProductVariantNewPage'
import { ProductsPage } from '../pages/products/ProductsPage'
import { LoginPage } from '../pages/login/LoginPage'
import { MembersPage } from '../pages/members/MembersPage'
import { MemberNewPage } from '../pages/members/MemberNewPage'
import { MemberEditPage } from '../pages/members/MemberEditPage'
import { InvitesPage } from '../pages/members/InvitesPage'
import { CustomersPage } from '../pages/customers/CustomersPage'
import { CustomerDetailPage } from '../pages/customers/CustomerDetailPage'
import { DeliveriesPage } from '../pages/deliveries/DeliveriesPage'
import { DeliveryDetailPage } from '../pages/deliveries/DeliveryDetailPage'
import { PrivateRoute } from './PrivateRoute'
import { RoleRoute } from './RoleRoute'

export function AppRouter() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        path="/"
        element={
          <PrivateRoute>
            <RoleRoute view="staff">
              <AppLayout />
            </RoleRoute>
          </PrivateRoute>
        }
      >
        <Route index element={<Navigate to="products" replace />} />
        <Route path="products" element={<ProductsPage />} />
        <Route path="products/new" element={<ProductNewPage />} />
        <Route path="products/:productId/edit" element={<ProductEditPage />} />
        <Route path="products/:productId/variants/new" element={<ProductVariantNewPage />} />
        <Route
          path="products/:productId/variants/:variantId/edit"
          element={<ProductVariantEditPage />}
        />
        <Route path="categories" element={<CategoriesPage />} />
        <Route path="categories/new" element={<CategoryNewPage />} />
        <Route path="categories/:categoryId/edit" element={<CategoryEditPage />} />
        <Route path="orders" element={<OrdersPage />} />
        <Route path="orders/:id" element={<OrderDetailPage />} />
        <Route path="coupons" element={<CouponsPage />} />
        <Route path="coupons/new" element={<CouponNewPage />} />
        <Route path="coupons/:id/edit" element={<CouponEditPage />} />
        <Route path="daily-essentials" element={<DailyEssentialsPage />} />
        <Route path="banners" element={<BannersPage />} />
        <Route path="banners/new" element={<BannerNewPage />} />
        <Route path="banners/:id/edit" element={<BannerEditPage />} />
        <Route path="members" element={<MembersPage />} />
        <Route path="members/new" element={<MemberNewPage />} />
        <Route path="members/:id/edit" element={<MemberEditPage />} />
        <Route path="invites" element={<InvitesPage />} />
        <Route path="customers" element={<CustomersPage />} />
        <Route path="customers/:id" element={<CustomerDetailPage />} />
      </Route>
      <Route
        path="/deliveries"
        element={
          <PrivateRoute>
            <RoleRoute view="delivery">
              <DeliveryLayout />
            </RoleRoute>
          </PrivateRoute>
        }
      >
        <Route index element={<DeliveriesPage />} />
        <Route path=":id" element={<DeliveryDetailPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
