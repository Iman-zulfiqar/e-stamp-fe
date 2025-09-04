import { Card } from '@/components/ui/card';
import bank_logo from "../assets/bankLogo-BOP.png"
import img from "../assets/footer-img.png"
export default function Footer() {
  return (
    <footer className="bg-gray-700 text-white py-8">
      <div className="max-w-7xl mx-auto px-4">
        {/* Partners Section */}
       

        {/* Footer Links */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 text-left font-light">
          <div>
            <h4 className="text-lg font-semibold mb-4">About Us</h4>
            <ul className="space-y-2">
              <li>
                <a href="#" className="text-gray-300 hover:text-white transition-colors">
                  e-Stamping
                </a>
              </li>
              <li>
                <a href="#" className="text-gray-300 hover:text-white transition-colors">
                  Board Of Revenue
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-lg font-semibold mb-4">Help</h4>
            <ul className="space-y-2">
              <li>
                <a href="#" className="text-gray-300 hover:text-white transition-colors">
                  FAQs
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-lg font-semibold mb-4">Contact Us</h4>
            <ul className="space-y-2">
              <li>
                <a href="mailto:estamp-support@punjab-zameen.gov.pk" className="text-gray-300 hover:text-white transition-colors">
                  estamp-support@punjab-zameen.gov.pk
                </a>
              </li>
            </ul>
          </div>

          <div className="text-left mb-8">
          <h3 className="text-lg font-semibold mb-4">Partners</h3>
          <div className="inline bg-white/10">
            
            <img src={bank_logo} alt="" />
               
            
          </div>
        </div>
        </div>
        <img src={img} alt=""  className=' m-auto w-64' />
      </div>
    </footer>
  );
}