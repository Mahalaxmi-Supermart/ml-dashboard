import { all } from 'redux-saga/effects'
import { authWatcher } from '../redux/sagas/authSaga'
import { categoriesWatcher } from '../redux/sagas/categoriesSaga'
import { ordersWatcher } from '../redux/sagas/ordersSaga'
import { productsWatcher } from '../redux/sagas/productsSaga'
import { couponsWatcher } from '../redux/sagas/couponsSaga'
import { membersWatcher } from '../redux/sagas/membersSaga'
import { invitesWatcher } from '../redux/sagas/invitesSaga'
import { customersWatcher } from '../redux/sagas/customersSaga'
import { deliveriesWatcher } from '../redux/sagas/deliveriesSaga'
import { bannersWatcher } from '../redux/sagas/bannersSaga'
import { dailyEssentialsWatcher } from '../redux/sagas/dailyEssentialsSaga'

export default function* rootSaga() {
  yield all([
    authWatcher(),
    categoriesWatcher(),
    ordersWatcher(),
    productsWatcher(),
    couponsWatcher(),
    membersWatcher(),
    invitesWatcher(),
    customersWatcher(),
    deliveriesWatcher(),
    bannersWatcher(),
    dailyEssentialsWatcher(),
  ])
}
