export function randomDelay(min: number, max: number): Promise<void> {
  const ms = Math.floor(Math.random() * (max - min + 1)) + min
  return new Promise((resolve) => setTimeout(resolve, ms))
}


export function parseSalary(text: string): { min?: number; max?: number } {
  const numbers = text.replace(/\s/g, '').match(/\d+/g)?.map(Number) ?? []
  if (numbers.length === 0) return {}
  if (numbers.length === 1) return { min: numbers[0] }
  return { min: Math.min(...numbers), max: Math.max(...numbers) }
}
