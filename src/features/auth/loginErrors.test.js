import { expect, test } from 'vitest'
import { describeLoginError } from './loginErrors'

test('signup-disabled error is the invite-only notice', () => {
  expect(describeLoginError({ message: 'Signups not allowed for otp', code: 'otp_disabled' })).toEqual({ kind: 'invite-only' })
  expect(describeLoginError({ message: 'Signups not allowed for this instance' })).toEqual({ kind: 'invite-only' })
})
test('rate limit gets a friendly message', () => {
  expect(describeLoginError({ status: 429, message: 'email rate limit exceeded' }).message).toMatch(/Terlalu banyak/)
})
test('anything else gets a generic recovery message', () => {
  expect(describeLoginError({ message: 'boom' }).message).toMatch(/coba lagi/)
})

test('wrong email or password', () => {
  expect(describeLoginError({ status: 400, code: 'invalid_credentials', message: 'Invalid login credentials' }))
    .toEqual({ kind: 'error', message: 'Email atau password salah.' })
})
test('unconfirmed user', () => {
  expect(describeLoginError({ code: 'email_not_confirmed', message: 'Email not confirmed' }).message)
    .toMatch(/belum dikonfirmasi/)
})
