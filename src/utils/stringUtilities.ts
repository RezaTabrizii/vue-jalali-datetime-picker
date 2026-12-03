/** Keep the first `maxParts` parts of a delimited string, appending `…` if any were dropped. */
export const truncateSplit = (str: string, delimiter: string, maxParts: number): string => {
  if (!str) return "";
  const parts = str.split(delimiter);
  if (parts.length <= maxParts) return str;
  return parts.slice(0, maxParts).join(delimiter) + "…";
};
