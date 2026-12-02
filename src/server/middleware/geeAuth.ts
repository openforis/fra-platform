// @ts-ignore
import { data, initialize } from '@google/earthengine'
import { NextFunction, Request, Response } from 'express'

const geePrivateKey = JSON.parse(process.env.GEE_PRIVATE_KEY ?? '{}')

const authenticateToGee = async function authenticateToGee(): Promise<void> {
  return new Promise((resolve, reject) => {
    data.authenticateViaPrivateKey(
      geePrivateKey,
      () => {
        initialize(
          null,
          null,
          () => {
            resolve()
          },
          (err: any) => {
            reject(err)
          }
        )
      },
      (err: any) => {
        reject(err)
      }
    )
  })
}

const requireLogin = async (_req: Request, _res: Response, next: NextFunction): Promise<void> => {
  try {
    if (data.getAuthToken() === null) await authenticateToGee()
    next()
  } catch (error) {
    next(error)
  }
}

export const GeeAuthMiddleware = {
  requireLogin,
}
