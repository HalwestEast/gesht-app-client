import type { ReactNode } from 'react'

const ADDRESS = /(?:https?:\/\/|www\.)\S+/gi
/** What can come right after an address, but isn't part of it */
const AFTER = /[.,;:!?'"،؛؟»”’]$/

/** A text in which web addresses are links */
export function LinkedText({ children: text }: { children: string }) {
  const parts: Array<ReactNode> = []
  let end = 0

  for (const { 0: match, index } of text.matchAll(ADDRESS)) {
    let address = match
    while (
      AFTER.test(address) ||
      // "(see www.example.com)", but not "…/wiki/Duhok_(city)"
      (address.endsWith(')') && !address.includes('('))
    ) {
      address = address.slice(0, -1)
    }

    parts.push(
      text.slice(end, index),
      <a
        key={index}
        href={/^www\./i.test(address) ? `https://${address}` : address}
        target="_blank"
        rel="noreferrer"
        className="font-semibold wrap-anywhere text-sky-700 underline underline-offset-2 outline-none hover:text-sky-900 focus-visible:ring-4 focus-visible:ring-sky-300/70"
      >
        {address}
      </a>,
    )
    end = index + address.length
  }

  return [...parts, text.slice(end)]
}
