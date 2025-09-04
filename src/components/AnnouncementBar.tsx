import { Phone } from 'lucide-react';

export default function AnnouncementBar() {
  return (
    <div className="bg-[#d7f4e1] text-black px-4 py-2 text-sm">
      <div className="max-w-7xl mx-auto flex items-center justify-center space-x-2">
        <Phone className="h-4 w-4" />
        <span>HELPLINE: (042) 111-22-22-77 (Monday to Saturday 8:00 AM - 5:00 PM)</span>
      </div>
    </div>
  );
}