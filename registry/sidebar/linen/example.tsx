"use client"

import { useState } from "react"

import { sample } from "../_contract"
import { Sidebar } from "./component"

export default function Example() {
  const [group, setGroup] = useState(sample.activeGroupId)
  const [active, setActive] = useState(sample.activeId)
  return (
    <Sidebar
      {...sample}
      activeGroupId={group}
      activeId={active}
      onSelect={setActive}
      onGroupSelect={(id) => {
        setGroup(id)
        const first = sample.groups?.find((g) => g.id === id)?.items[0]
        if (first) setActive(first.id)
      }}
    />
  )
}
