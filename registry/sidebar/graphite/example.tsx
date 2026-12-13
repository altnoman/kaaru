"use client"

import { useState } from "react"

import { sample } from "../_contract"
import { Sidebar } from "./component"

export default function Example() {
  const [active, setActive] = useState(sample.activeId)
  return <Sidebar {...sample} activeId={active} onSelect={setActive} />
}
