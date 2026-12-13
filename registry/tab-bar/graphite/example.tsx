"use client"

import { useState } from "react"

import { sample } from "../_contract"
import { TabBar } from "./component"

export default function Example() {
  const [active, setActive] = useState(sample.activeId)
  return <TabBar {...sample} activeId={active} onSelect={setActive} />
}
