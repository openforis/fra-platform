import { Express } from 'express'

import { ActivitiesApi } from 'server/api/cycleData/activities'
import { ContactsApi } from 'server/api/cycleData/contacts'
import { DashboardApi } from 'server/api/cycleData/dashboard'
import { DescriptionsApi } from 'server/api/cycleData/descriptions'
import { HistoryApi } from 'server/api/cycleData/history'
import { LinksApi } from 'server/api/cycleData/links'
import { NationalDataPointApi } from 'server/api/cycleData/nationalDataPoint'
import { RepositoryApi } from 'server/api/cycleData/repository'
import { ReviewApi } from 'server/api/cycleData/review'
import { TableDataApi } from 'server/api/cycleData/table'
import { ValidationsApi } from 'server/api/cycleData/validations'
import { ExtDataApi } from 'server/api/extData'
import { ApiContextMiddleware } from 'server/middleware/apiContext'
import { validators } from 'server/middleware/apiContext/validateQueryParams/validators'

import { AdminApi } from './admin'
import { AreaApi } from './area'
import { AuthApi } from './auth'
import { DefinitionApi } from './definitions'
import { ExplorerApi } from './explorer'
import { FileApi } from './file'
import { GeoApi } from './geo'
import { HealthApi } from './health'
import { InitApi } from './init'
import { KioskApi } from './kiosk'
import { MessageCenterApi } from './messageCenter'
import { MetadataApi } from './metadata'
import { UserApi } from './user'

/**
 * API Controller
 * Initialize APIs here
 */

export const Api = {
  init: (express: Express): void => {
    // validate params
    express.use('/api/*path', ApiContextMiddleware.validateQueryParams)
    Object.keys(validators).forEach((paramName) => express.param(paramName, ApiContextMiddleware.validateRouteParam))
    // context middleware applied to all api endpoints
    express.use('/api/*path', ApiContextMiddleware.initContext)

    // init all endpoints
    HealthApi.init(express)
    AuthApi.init(express)
    AdminApi.init(express)
    AreaApi.init(express)
    DefinitionApi.init(express)
    ExplorerApi.init(express)
    ExtDataApi.init(express)
    FileApi.init(express)
    GeoApi.init(express)
    InitApi.init(express)
    KioskApi.init(express)
    MessageCenterApi.init(express)
    MetadataApi.init(express)
    UserApi.init(express)
    // cycle data apis
    ActivitiesApi.init(express)
    ContactsApi.init(express)
    DashboardApi.init(express)
    DescriptionsApi.init(express)
    HistoryApi.init(express)
    LinksApi.init(express)
    NationalDataPointApi.init(express)
    RepositoryApi.init(express)
    ReviewApi.init(express)
    TableDataApi.init(express)
    ValidationsApi.init(express)
  },
}
