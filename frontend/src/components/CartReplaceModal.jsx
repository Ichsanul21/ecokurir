import { useStore } from '../store'
import { X } from 'lucide-react'
import { Button } from '../ui/Button'
import { Card, CardBody } from '../ui/Card'

export default function CartReplaceModal() {
  const showCartReplaceModal = useStore((s) => s.showCartReplaceModal)
  const pendingCartItem = useStore((s) => s.pendingCartItem)
  const confirmCartReplace = useStore((s) => s.confirmCartReplace)
  const cancelCartReplace = useStore((s) => s.cancelCartReplace)

  if (!showCartReplaceModal || !pendingCartItem) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 backdrop-blur-sm"
      onClick={cancelCartReplace}
    >
      <Card
        className="w-full sm:max-w-sm rounded-b-none sm:rounded-2xl shadow-lg animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-border">
          <h2 className="text-lg font-bold text-text-primary">Replace Cart?</h2>
          <button onClick={cancelCartReplace} className="p-1.5 rounded-lg hover:bg-bg-subtle text-text-tertiary transition-colors">
            <X size={18} />
          </button>
        </div>

        <CardBody className="space-y-4">
          <p className="text-sm text-text-secondary">
            Your cart already has items from <span className="font-semibold text-text-primary">{pendingCartItem.umkmName}</span>.
            Replace with items from <span className="font-semibold text-accent">{pendingCartItem.umkmName}</span>?
          </p>

          <div className="flex gap-3">
            <Button variant="secondary" size="md" className="flex-1" onClick={cancelCartReplace}>
              Cancel
            </Button>
            <Button variant="primary" size="md" className="flex-1" onClick={confirmCartReplace}>
              Replace
            </Button>
          </div>
        </CardBody>
      </Card>
    </div>
  )
}
