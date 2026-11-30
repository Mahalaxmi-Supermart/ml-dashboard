import { all } from 'redux-saga/effects'
import { authWatcher } from '../redux/sagas/authSaga'
import { categoriesWatcher } from '../redux/sagas/categoriesSaga'
import { ordersWatcher } from '../redux/sagas/ordersSaga'
import { productsWatcher } from '../redux/sagas/productsSaga'

export default function* rootSaga() {
  yield all([authWatcher(), categoriesWatcher(), ordersWatcher(), productsWatcher()])
}
