import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { LogOut, User } from "lucide-react";
import logo from "../assets/logo.png";
import { useCurrentUser } from "@/queries/auth";
import { useAuth } from "@/context/authContext.tsx";

export default function Header() {
  const { logout } = useAuth();
  const { data: user, isLoading } = useCurrentUser();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
  };

  return (
    <header className="bg-primary text-primary-foreground px-4 py-3">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        {/* Logo Section */}
        <div className="flex items-center space-x-2">
          <img src={logo} alt="" />
        </div>

        {/* User Info Section - Only show when authenticated */}
        {user && (
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <User className="h-5 w-5" />
              <span className="text-sm capitalize">{user.name}</span>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={handleLogout}
              className="text-primary bg-primary-foreground hover:bg-primary-foreground/80"
            >
              <LogOut className="h-4 w-4 mr-2" />
              Logout
            </Button>
          </div>
        )}
      </div>
    </header>
  );
}
