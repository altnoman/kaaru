"use client"

import { useState } from "react"

import { sample } from "../_contract"
import { Tabs } from "./component"

export default function Example() {
  const [value, setValue] = useState(sample.value)
  return <Tabs {...sample} value={value} onChange={setValue} />
}
