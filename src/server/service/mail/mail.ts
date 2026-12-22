import nodemailer from 'nodemailer'

import { notifyLinksInvalid } from 'server/service/mail/notifyLinksInvalid'
import { remindReviewers } from 'server/service/mail/remindReviewers'
import { ProcessEnv } from 'server/utils'
import { Logger } from 'server/utils/logger'

import { assessmentNotifyUsers } from './assessmentNotifyUsers'
import { countryUpdateRequestApproveNotify } from './countryUpdateRequestApproveNotify'
import { countryUpdateRequestNotify } from './countryUpdateRequestNotify'
import { countryUpdateRequestRejectNotify } from './countryUpdateRequestRejectNotify'
import { oneToOneMessage } from './oneToOneMessage'
import { resetPassword } from './resetPassword'
import { userInvite } from './userInvite'
import { userNotifyAcceptedInvitation } from './userNotifyAcceptedInvitation'

const mailTransport = nodemailer.createTransport({
  pool: true,
  maxConnections: 1,
  host: process.env.FRA_MAIL_HOST,
  port: Number(process.env.FRA_MAIL_PORT),
  secure: process.env.FRA_MAIL_SECURE === 'true',
  tls: {
    ciphers: 'SSLv3',
    rejectUnauthorized: false,
    requestCert: true,
  },
  auth: {
    user: process.env.FRA_MAIL_USER,
    pass: process.env.FRA_MAIL_PASSWORD,
  },
})

const emailDefaults = {
  from: '"FRA Platform" <fra-platform@fao.org>',
}

export interface MailServiceEmail {
  from?: string
  to: string
  subject: string
  text: string
  html: string
}

export const sendMail = async (email: MailServiceEmail): Promise<void> => {
  if (ProcessEnv.fraMailEnabled) {
    await new Promise<void>((resolve, reject) => {
      mailTransport.sendMail({ ...emailDefaults, ...email }, (error: Error | any, _info) => {
        if (error) {
          // 501 and 550 are errors from the mail server: email address not found
          if (error.responseCode === 501 || error.responseCode === 550) {
            reject(new Error(error.response))
          } else {
            reject(error)
          }
        } else {
          resolve()
        }
      })
    })
  } else {
    Logger.debug('MailService.sendMail')
    Logger.debug(JSON.stringify({ email }, null, 2))
  }
}

export const MailService = {
  assessmentNotifyUsers,
  countryUpdateRequestApproveNotify,
  countryUpdateRequestNotify,
  countryUpdateRequestRejectNotify,
  notifyLinksInvalid,
  oneToOneMessage,
  remindReviewers,
  resetPassword,
  sendMail,
  userInvite,
  userNotifyAcceptedInvitation,
}
