const NBSP = ' ';
const DIGIT = '[\\d⁰¹²³⁴⁵⁶⁷⁸⁹]';

// Keep numbers attached to their units and product names attached to their versions,
// so a line never breaks between "0.338" and "px" or between "TwinCAT" and "3".
export function tidy(text) {
  return text
    .replace(new RegExp(`(${DIGIT}) (?=(px|mm|cm|ms|s|dB|FPS|Hz|GB|m|km/h)\\b)`, 'g'), `$1${NBSP}`)
    .replace(/ × /g, `${NBSP}×${NBSP}`)
    .replace(/\b(TwinCAT|ROS|CSCI|RTX|Qwen3-VL) (?=\d)/g, `$1${NBSP}`);
}
