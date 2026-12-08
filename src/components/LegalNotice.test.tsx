import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderWithProviders } from '../test/utils'
import { ATTRIBUTION_URL, LegalNotice, SOURCE_URL } from './LegalNotice'

describe('LegalNotice', () => {
  it('afișează atribuirea SeVinde și linkul către codul sursă', () => {
    renderWithProviders(<LegalNotice />)
    expect(screen.getByRole('link', { name: 'Bazat pe SeVinde' })).toHaveAttribute('href', ATTRIBUTION_URL)
    expect(screen.getByRole('link', { name: 'Cod sursă (AGPL-3.0)' })).toHaveAttribute('href', SOURCE_URL)
    expect(ATTRIBUTION_URL).toBe('https://github.com/SeVinde')
  })
})
