import { Bell, User } from "lucide-react"
import { Button } from "../common/Button"

export function Header() {
  return (
    <header className="sticky top-0 z-30 flex h-[56px] items-center justify-end border-b bg-white px-6">
      <div className="flex items-center space-x-4">
        <Button variant="ghost" size="icon" className="text-text-secondary">
          <Bell className="h-5 w-5" />
        </Button>
        <div className="flex items-center space-x-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary">
            <User className="h-4 w-4" />
          </div>
          <span className="text-sm font-medium text-text-primary">Admin User</span>
        </div>
      </div>
    </header>
  )
}
