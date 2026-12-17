/** Joins truthy class names: `cx(styles.row, isFriend && styles.friend)`. */
export function cx(...classNames: (string | false | null | undefined)[]): string {
  return classNames.filter(Boolean).join(' ')
}
