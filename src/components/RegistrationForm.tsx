import { useEffect, useState } from 'react';
import { Send } from 'lucide-react';
import { useContent } from '../content/ContentContext';
import { useNavigate } from 'react-router-dom';

// API Wilayah Indonesia (github ibnux/data-indonesia)
const WIL_API = 'https://ibnux.github.io/data-indonesia/';

type Option = { id: string; name: string };

function RegistrationForm() {
  const { content } = useContent();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    whatsapp: '',
    provinceId: '',
    cityId: '',
    districtId: '',
    field: '',
    levels: [] as string[],
    experience: '',
    cv: null as File | null
  });

  const [provinces, setProvinces] = useState<Option[]>([]);
  const [cities, setCities] = useState<Option[]>([]);
  const [districts, setDistricts] = useState<Option[]>([]);

  // load provinsi
  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(`${WIL_API}/provinsi.json`);
        const data: any[] = await res.json();
        setProvinces(data.map((p: any) => ({ id: String(p.id), name: p.nama })));
      } catch (e) {
        console.error('Gagal memuat provinsi', e);
      }
    })();
  }, []);

  // load kota
  useEffect(() => {
    (async () => {
      try {
        setCities([]); setDistricts([]);
        if (!formData.provinceId) return;
        const res = await fetch(`${WIL_API}/kabupaten/${formData.provinceId}.json`);
        const data: any[] = await res.json();
        setCities(data.map((c: any) => ({ id: String(c.id), name: c.nama })));
      } catch (e) {
        console.error('Gagal memuat kota/kabupaten', e);
      }
    })();
  }, [formData.provinceId]);

  // load kecamatan
  useEffect(() => {
    (async () => {
      try {
        setDistricts([]);
        if (!formData.cityId) return;
        const res = await fetch(`${WIL_API}/kecamatan/${formData.cityId}.json`);
        const data: any[] = await res.json();
        setDistricts(data.map((d: any) => ({ id: String(d.id), name: d.nama })));
      } catch (e) {
        console.error('Gagal memuat kecamatan', e);
      }
    })();
  }, [formData.cityId]);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  // Data jenjang statis yang sama dengan komponen StudentLevels
  const levelOptions = [
    { title: 'TK', description: 'Taman Kanak-Kanak' },
    { title: 'SD', description: 'Sekolah Dasar' },
    { title: 'SMP', description: 'Sekolah Menengah Pertama' },
    { title: 'SMA/SMK', description: 'Sekolah Menengah Atas/Kejuruan' },
    { title: 'Kuliah', description: 'Mahasiswa Perguruan Tinggi' },
  ];

  // bidang ajar
  const defaultTeachingFields = [
    'Akademik',
    'Olahraga',
    'Musik',
    'Jarimatika',
    'Calistung',
    'Persiapan Ujian',
    'Bahasa',
  ];
  const teachingFieldOptions = (content.teachingFields && content.teachingFields.length > 0)
    ? (content.teachingFields as any[]).map((f) => (f?.title || '').trim()).filter(Boolean)
    : defaultTeachingFields;

  const handleCheckboxChange = (level: string) => {
    setFormData(prev => ({
      ...prev,
      levels: prev.levels.includes(level)
        ? prev.levels.filter(l => l !== level)
        : [...prev.levels, level]
    }));
  };

  // Fungsi untuk normalisasi nomor WhatsApp
  const normalizeWhatsAppNumber = (number: string): string => {
    if (!number) return '';
    
    // Hapus semua karakter non-digit
    let cleaned = number.replace(/\D/g, '');
    
    if (!cleaned) return '';
    
    // Jika dimulai dengan 0, ganti dengan 62
    if (cleaned.startsWith('0')) {
      cleaned = '62' + cleaned.slice(1);
    }
    // Jika dimulai dengan 8 (tanpa 0), tambahkan 62
    else if (cleaned.startsWith('8') && !cleaned.startsWith('62')) {
      cleaned = '62' + cleaned;
    }
    // Jika tidak dimulai dengan 62, tambahkan 62
    else if (!cleaned.startsWith('62')) {
      cleaned = '62' + cleaned;
    }
    
    return cleaned;
  };

  // Fungsi untuk validasi nomor WhatsApp Indonesia
  const validateWhatsAppNumber = (number: string): { valid: boolean; message: string } => {
    const normalized = normalizeWhatsAppNumber(number);
    
    // Nomor harus ada
    if (!normalized) {
      return { valid: false, message: 'Nomor WhatsApp tidak boleh kosong' };
    }
    
    // Harus dimulai dengan 62
    if (!normalized.startsWith('62')) {
      return { valid: false, message: 'Nomor harus dimulai dengan 62 atau 0' };
    }
    
    // Panjang nomor Indonesia: 62 + 8-11 digit = 10-13 digit total
    if (normalized.length < 10 || normalized.length > 13) {
      return { valid: false, message: `Nomor tidak valid. Panjang: ${normalized.length} digit (seharusnya 10-13 digit)` };
    }
    
    return { valid: true, message: 'Valid' };
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const provinceName = provinces.find(p => p.id === formData.provinceId)?.name || '';
      const cityName = cities.find(c => c.id === formData.cityId)?.name || '';
      const districtName = districts.find(d => d.id === formData.districtId)?.name || '';

      // Create FormData for multipart/form-data request
      const formDataToSend = new FormData();
      formDataToSend.append('name', formData.name);
      formDataToSend.append('whatsapp', formData.whatsapp);
      formDataToSend.append('province', provinceName);
      formDataToSend.append('city', cityName);
      formDataToSend.append('district', districtName);
      formDataToSend.append('field', formData.field);
      formDataToSend.append('levels', JSON.stringify(formData.levels));
      formDataToSend.append('experience', formData.experience);

      // Append CV file if exists
      if (formData.cv) {
        formDataToSend.append('cv', formData.cv);
      }

      // Simpan data ke database
      const response = await fetch('http://localhost:4000/api/registration', {
        method: 'POST',
        body: formDataToSend,
      });

      if (!response.ok) {
        let errorMessage = 'Failed to save registration';
        try {
          const errorData = await response.json();
          errorMessage = errorData.error || errorMessage;
        } catch (e) {
          // If response is not JSON, use status text
          errorMessage = `Server error: ${response.status} ${response.statusText}`;
        }
        throw new Error(errorMessage);
      }

      // Show success alert
      alert('✅ Pendaftaran berhasil! Data Anda telah tersimpan. Tim kami akan menghubungi Anda segera.');

      setSubmitSuccess(true);
      setFormData({
        name: '',
        whatsapp: '',
        provinceId: '',
        cityId: '',
        districtId: '',
        field: '',
        levels: [],
        experience: '',
        cv: null
      });

      // Hide success message after 2 seconds
      setTimeout(() => {
        setSubmitSuccess(false);
      }, 2000);
    } catch (error) {
      console.error('Error saat mengirim form:', error);
      alert('Terjadi kesalahan saat mengirim data. Silakan coba lagi.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="registration-form" className="py-20 bg-gradient-to-br from-gray-50 to-blue-50">
      <div className="max-w-3xl mx-auto px-6 lg:px-8">
                <div className="text-center mb-12">
          <h2 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-4">
            Daftar Sekarang
          </h2>
          <p className="text-xl text-gray-600">
            Isi formulir di bawah ini dan bergabunglah dengan ribuan tentor profesional lainnya
          </p>
        </div>
        <div className="text-center mb-12">
          <h2 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-4">
            {content.registration?.title ?? 'Daftar Sekarang'}
          </h2>
          <p className="text-xl text-gray-600">
            {content.registration?.description ?? 'Isi formulir di bawah ini dan bergabunglah dengan ribuan tentor profesional lainnya'}
          </p>
        </div>

        {submitSuccess && (
          <div className="mb-8 bg-green-50 border border-green-200 rounded-xl p-6 text-center">
            <p className="text-green-800 font-semibold text-lg">
              ✓ Terima kasih! Data Anda telah kami terima. Tim kami akan menghubungi Anda segera.
            </p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="bg-white rounded-3xl shadow-xl p-8 lg:p-12">
          <div className="space-y-6">
            {/* Nama */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Nama Lengkap *</label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                placeholder="Masukkan nama lengkap Anda"
              />
            </div>

            {/* WhatsApp */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Nomor WhatsApp *</label>
              <input
                type="tel"
                required
                value={formData.whatsapp}
                onChange={(e) => setFormData({ ...formData, whatsapp: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                placeholder="08xxxxxxxxxx"
              />
            </div>

            {/* Wilayah */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Domisili *</label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
                <select
                  required
                  value={formData.provinceId}
                  onChange={(e) => setFormData({ ...formData, provinceId: e.target.value, cityId: '', districtId: '' })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                >
                  <option value="">Pilih Provinsi</option>
                  {provinces.map(p => (<option key={p.id} value={p.id}>{p.name}</option>))}
                </select>
                <select
                  required
                  disabled={!formData.provinceId}
                  value={formData.cityId}
                  onChange={(e) => setFormData({ ...formData, cityId: e.target.value, districtId: '' })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all disabled:bg-gray-100"
                >
                  <option value="">Pilih Kota/Kabupaten</option>
                  {cities.map(c => (<option key={c.id} value={c.id}>{c.name}</option>))}
                </select>
              </div>
              <div className="grid grid-cols-1">
                <select
                  required
                  disabled={!formData.cityId}
                  value={formData.districtId}
                  onChange={(e) => setFormData({ ...formData, districtId: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all disabled:bg-gray-100"
                >
                  <option value="">Pilih Kecamatan</option>
                  {districts.map(d => (<option key={d.id} value={d.id}>{d.name}</option>))}
                </select>
              </div>
            </div>

            {/* Bidang */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Bidang Pengajaran *</label>
              <select
                required
                value={formData.field}
                onChange={(e) => setFormData({ ...formData, field: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
              >
                <option value="">Pilih Bidang</option>
                {teachingFieldOptions.map((opt) => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </div>

            {/* Jenjang */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-3">Jenjang yang Siap Diajar *</label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {levelOptions.map((level) => (
                  <label key={level.title} className="flex items-center gap-2 p-3 border border-gray-300 rounded-xl hover:bg-blue-50 cursor-pointer transition-colors">
                    <input
                      type="checkbox"
                      checked={formData.levels.includes(level.title)}
                      onChange={() => handleCheckboxChange(level.title)}
                      className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                    />
                    <span className="text-sm font-medium text-gray-700">{level.title}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Pengalaman */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Pengalaman Mengajar *</label>
              <textarea
                required
                value={formData.experience}
                onChange={(e) => setFormData({ ...formData, experience: e.target.value })}
                rows={4}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all resize-none"
                placeholder="Ceritakan pengalaman mengajar Anda (misal: durasi, tempat, pencapaian)"
              />
            </div>

            {/* Upload CV */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Upload CV</label>
              <input
                type="file"
                accept=".pdf,.doc,.docx"
                onChange={(e) => {
                  const file = e.target.files?.[0] || null;
                  setFormData({ ...formData, cv: file });
                }}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
              />
              <p className="text-sm text-gray-500 mt-1">
                Format yang didukung: PDF, DOC, DOCX. Maksimal 5MB.
              </p>
              {formData.cv && (
                <p className="text-sm text-green-600 mt-1">
                  File dipilih: {formData.cv.name}
                </p>
              )}
            </div>

            {/* Tombol Submit */}
            <button
              type="submit"
              disabled={isSubmitting || formData.levels.length === 0}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-xl text-lg font-semibold shadow-lg hover:shadow-xl transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 flex items-center justify-center gap-2"
            >
              {isSubmitting ? (
                <span>Mengirim...</span>
              ) : (
                <>
                  <Send className="w-5 h-5" />
                  <span>Kirim Pendaftaran</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}

export default RegistrationForm;