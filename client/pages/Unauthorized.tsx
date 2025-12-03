import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Lock, ArrowLeft } from "lucide-react";

export default function Unauthorized() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center p-4">
      <div className="text-center max-w-md">
        <div className="mb-8">
          <Lock className="w-24 h-24 text-white/20 mx-auto mb-4" />
          <h1 className="text-5xl font-bold text-white mb-2">403</h1>
          <h2 className="text-2xl font-semibold text-white/90 mb-4">
            Access Denied
          </h2>
          <p className="text-white/70 text-lg">
            You don't have permission to access this resource
          </p>
        </div>

        <div className="space-y-3">
          <Button
            onClick={() => navigate("/dashboard")}
            className="w-full bg-white text-blue-600 hover:bg-gray-100 font-semibold py-2 h-auto"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
          </Button>
          <Button
            onClick={() => navigate("/")}
            variant="outline"
            className="w-full text-white border-white hover:bg-white/10 font-semibold py-2 h-auto"
          >
            Go to Home
          </Button>
        </div>
      </div>
    </div>
  );
}
