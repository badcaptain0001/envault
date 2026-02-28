import fs from "node:fs"
import path from "node:path"

const packageJsonPath = path.join(process.cwd(), "package.json")
const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, "utf8"))

const minimums = {
  next: "16.0.1",
  react: "19.1.1",
  "react-dom": "19.1.1",
}

function normalize(version) {
  return version.replace(/^[~^]/, "")
}

function compareVersions(left, right) {
  const leftParts = normalize(left).split(".").map(Number)
  const rightParts = normalize(right).split(".").map(Number)

  const maxLength = Math.max(leftParts.length, rightParts.length)
  for (let index = 0; index < maxLength; index += 1) {
    const leftValue = leftParts[index] || 0
    const rightValue = rightParts[index] || 0
    if (leftValue > rightValue) return 1
    if (leftValue < rightValue) return -1
  }
  return 0
}

const failed = Object.entries(minimums).filter(([name, minimum]) => {
  const installed = packageJson.dependencies?.[name]
  if (!installed) {
    return true
  }

  return compareVersions(installed, minimum) < 0
})

if (failed.length > 0) {
  console.error("Security version gate failed:")
  failed.forEach(([name, minimum]) => {
    const actual = packageJson.dependencies?.[name] || "missing"
    console.error(`- ${name}: expected >= ${minimum}, found ${actual}`)
  })
  process.exit(1)
}

console.log("Security version gate passed.")
