import { Mail, Phone, MessageCircle, MapPin } from 'lucide-react';
import { useContent } from '../content/ContentContext';

function Footer() {
  const { content } = useContent();
  const email = (content.footer as any)?.email || 'info@bimbelcerdas.com';
  const whatsapp = (content.footer as any)?.whatsapp || '628123456789';
  const address = (content.footer as any)?.address || 'Jakarta, Indonesia';
  const adminWhatsapp = (content.footer as any)?.adminWhatsapp || '628123456789';
  const adminWhatsappMessage = (content.footer as any)?.adminWhatsappMessage || 'Halo cs BimbelCerdas, saya ingin bertanya mengenai layanan bimbingan belajar.';
  const footerText = content.footer?.text;

  return (
    <footer className="bg-gray-900 text-white py-16">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
          <div>
            <h3 className="text-2xl font-bold mb-4 text-blue-400">BimbelCerdas</h3>
            <p className="text-gray-400 leading-relaxed">
              Platform yang menghubungkan tentor profesional dengan siswa di seluruh Indonesia.
            </p>
          </div>

          <div>
            <h4 className="font-bold text-lg mb-4">Kontak Kami</h4>
            <div className="space-y-3">
              <a href={`mailto:${email}`} className="flex items-center gap-2 text-gray-400 hover:text-blue-400 transition-colors">
                <Mail className="w-4 h-4" />
                <span className="text-sm">{email}</span>
              </a>
              <a href={`tel:+${whatsapp}`} className="flex items-center gap-2 text-gray-400 hover:text-blue-400 transition-colors">
                <Phone className="w-4 h-4" />
                <span className="text-sm">+{whatsapp.replace(/^\+?/, '')}</span>
              </a>
              <div className="flex items-center gap-2 text-gray-400">
                <MapPin className="w-4 h-4" />
                <span className="text-sm">{address}</span>
              </div>
            </div>
          </div>

          <div>
            <h4 className="font-bold text-lg mb-4">Admin Support</h4>
            <a
              href={`https://wa.me/${adminWhatsapp}?text=${encodeURIComponent(adminWhatsappMessage)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-green-600 hover:bg-green-700 px-6 py-3 rounded-xl font-semibold transition-all transform hover:scale-105"
            >
              <MessageCircle className="w-5 h-5" />
              <span>Chat Admin di WhatsApp</span>
            </a>
            <p className="text-sm text-gray-400 mt-3">
              {footerText || (
                <>
                  Senin - Jumat: 08.00 - 20.00 WIB<br />
                  Sabtu - Minggu: 09.00 - 17.00 WIB
                </>
              )}
            </p>
          </div>

          <div>
            <h4 className="font-bold text-lg mb-4">Informasi</h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li>
                <a href="#" className="hover:text-blue-400 transition-colors">Tentang Kami</a>
              </li>
              <li>
                <a href="#" className="hover:text-blue-400 transition-colors">Syarat & Ketentuan</a>
              </li>
              <li>
                <a href="#" className="hover:text-blue-400 transition-colors">Kebijakan Privasi</a>
              </li>
              <li>
                <a href="#" className="hover:text-blue-400 transition-colors">FAQ</a>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 pt-8 text-center">
          <p className="text-gray-400 text-sm">
            © 2024 BimbelCerdas. Semua hak cipta dilindungi.
          </p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;