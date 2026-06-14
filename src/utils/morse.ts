// 摩斯电码映射表
export const MORSE_CODE_MAP: Record<string, string> = {
  'A': '.-', 'B': '-...', 'C': '-.-.', 'D': '-..', 'E': '.',
  'F': '..-.', 'G': '--.', 'H': '....', 'I': '..', 'J': '.---',
  'K': '-.-', 'L': '.-..', 'M': '--', 'N': '-.', 'O': '---',
  'P': '.--.', 'Q': '--.-', 'R': '.-.', 'S': '...', 'T': '-',
  'U': '..-', 'V': '...-', 'W': '.--', 'X': '-..-', 'Y': '-.--',
  'Z': '--..',
  '0': '-----', '1': '.----', '2': '..---', '3': '...--', '4': '....-',
  '5': '.....', '6': '-....', '7': '--...', '8': '---..', '9': '----.',
};

// 反向映射表（摩斯电码 -> 字符）
export const REVERSE_MORSE_MAP: Record<string, string> = Object.entries(MORSE_CODE_MAP).reduce(
  (acc, [char, morse]) => {
    acc[morse] = char;
    return acc;
  },
  {} as Record<string, string>
);

/**
 * 将文本转换为摩斯电码
 * @param text 输入文本
 * @returns 摩斯电码字符串，字符间用空格分隔
 */
export function textToMorse(text: string): string {
  return text
    .toUpperCase()
    .split('')
    .map(char => MORSE_CODE_MAP[char] || '')
    .filter(Boolean)
    .join(' ');
}

/**
 * 将摩斯电码转换为文本
 * @param morse 摩斯电码字符串，字符间用空格分隔
 * @returns 解码后的文本
 */
export function morseToText(morse: string): string {
  return morse
    .split(' ')
    .map(code => REVERSE_MORSE_MAP[code] || '')
    .join('');
}

/**
 * 检查字符是否支持摩斯电码
 * @param char 字符
 * @returns 是否支持
 */
export function isValidChar(char: string): boolean {
  return char.toUpperCase() in MORSE_CODE_MAP;
}
