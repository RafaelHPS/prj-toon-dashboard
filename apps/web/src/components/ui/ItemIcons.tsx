import { useDataDragon } from '@/hooks/useDataDragon'
import { getItemIconUrl } from '@/services/data-dragon.service'

import styles from './ItemIcons.module.css'

interface ItemIconsProps {
  itemIds: readonly number[]
}

const ITEM_SLOTS = 6
const ICON_SIZE = 24

/** Six item slots plus the trinket (last id). Empty slots keep the row aligned. */
export function ItemIcons({ itemIds }: ItemIconsProps): React.JSX.Element {
  const { version } = useDataDragon()
  const items = itemIds.slice(0, ITEM_SLOTS)
  const emptySlots = Math.max(ITEM_SLOTS - items.length, 0)

  return (
    <div className={styles.row}>
      <span className="sr-only">{`${itemIds.length} itens`}</span>
      {items.map((itemId, index) => (
        <span key={`${itemId}-${index}`} className={styles.slot} aria-hidden="true">
          {version && (
            <img
              src={getItemIconUrl(version, itemId)}
              alt=""
              width={ICON_SIZE}
              height={ICON_SIZE}
              loading="lazy"
            />
          )}
        </span>
      ))}
      {Array.from({ length: emptySlots }, (_, index) => (
        <span key={`empty-${index}`} className={styles.slot} aria-hidden="true" />
      ))}
    </div>
  )
}
