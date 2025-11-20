import React, { useEffect, useState } from 'react';
import { useAuth } from '../auth/AuthContext';
import { useContent } from '../content/ContentContext';
import { Clock, DollarSign, Users, HeartHandshake, Headphones, BookOpen, Dumbbell, Music, Calculator, PenTool, FileText, Languages, Upload, X, UserCheck, Download } from 'lucide-react';
import { updateContent } from '../content/content';
import * as XLSX from 'xlsx';

const AdminDashboard: React.FC = () => {
  const { user, logout } = useAuth();
  const { content, refresh } = useContent();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [tab, setTab] = useState<'registrations' | 'hero' | 'benefits' | 'teachingFields' | 'testimonials' | 'footer'>('registrations');

  // State untuk drag & drop testimonials
  const [draggedTestimonialIndex, setDraggedTestimonialIndex] = useState<number | null>(null);

  const [hero, setHero] = useState(() => ({
    title: content.hero?.title || '',
    subtitle: content.hero?.subtitle || '',
    ctaText: content.hero?.ctaText || '',
    imageUrl: content.hero?.imageUrl || '',
    brandName: content.hero?.brandName || '',
    highlightCountText: content.hero?.highlightCountText || '',
  }));

  const [benefits, setBenefits] = useState<any[]>(() => content.benefits || []);
  const [teachingFields, setTeachingFields] = useState<any[]>(() => content.teachingFields || []);
  const [testimonials, setTestimonials] = useState<any[]>(() => content.testimonials || []);
  const [footerText, setFooterText] = useState<string>(() => content.footer?.text || '');
  const [footerEmail, setFooterEmail] = useState<string>(() => (content.footer as any)?.email || '');
  const [footerWhatsapp, setFooterWhatsapp] = useState<string>(() => (content.footer as any)?.whatsapp || '');
  const [footerAddress, setFooterAddress] = useState<string>(() => (content.footer as any)?.address || '');
  const [footerAdminWhatsapp, setFooterAdminWhatsapp] = useState<string>(() => (content.footer as any)?.adminWhatsapp || '');
  const [footerAdminWhatsappMessage, setFooterAdminWhatsappMessage] = useState<string>(() => (content.footer as any)?.adminWhatsappMessage || '');

  // State untuk data registrasi
  const [registrations, setRegistrations] = useState<any[]>([]);
  const [loadingRegistrations, setLoadingRegistrations] = useState(false);
  const [registrationStatuses, setRegistrationStatuses] = useState<Record<string, 'active' | 'inactive'>>({});
  const [registrationFilter, setRegistrationFilter] = useState<'baru' | 'aktif' | 'tidak_aktif'>('baru');
  const [registrationStatuses, setRegistrationStatuses] = useState<Record<string, 'active' | 'inactive'>>({});
  const [registrationFilter, setRegistrationFilter] = useState<'baru' | 'aktif' | 'tidak_aktif'>('baru');

  // Sync benefits whenever content updates from server
  useEffect(() => {
    setBenefits(content.benefits || []);
  }, [content.benefits]);

  // Sync teachingFields whenever content updates from server
  useEffect(() => {
    setTeachingFields(content.teachingFields || []);
  }, [content.teachingFields]);

  // Sync testimonials whenever content updates from server
  useEffect(() => {
    setTestimonials(content.testimonials || []);
  }, [content.testimonials]);

  // Sync footer text whenever content updates from server
  useEffect(() => {
    setFooterText(content.footer?.text || '');
    setFooterEmail((content.footer as any)?.email || '');
    setFooterWhatsapp((content.footer as any)?.whatsapp || '');
    setFooterAddress((content.footer as any)?.address || '');
    setFooterAdminWhatsapp((content.footer as any)?.adminWhatsapp || '');
    setFooterAdminWhatsappMessage((content.footer as any)?.adminWhatsappMessage || '');
  }, [content.footer]);

  // Load registrations data
  const loadRegistrations = async () => {
    setLoadingRegistrations(true);
    try {
      const response = await fetch('http://localhost:4000/api/registrations', {
        credentials: 'include', // Include cookies for session
      });
      if (response.ok) {
        const data = await response.json();
        setRegistrations(data);
      } else {
        console.error('Failed to load registrations:', response.status, response.statusText);
        setError('Gagal memuat data registrasi. Pastikan Anda sudah login sebagai admin.');
      }
    } catch (error) {
      console.error('Error loading registrations:', error);
      setError('Terjadi kesalahan saat memuat data registrasi.');
    } finally {
      setLoadingRegistrations(false);
    }
  };

  useEffect(() => {
    if (tab === 'registrations') {
      loadRegistrations();
    }
  }, [tab]);

  // Export to Excel function
  const exportToExcel = () => {
    if (registrations.length === 0) {
      alert('Tidak ada data registrasi untuk diekspor');
      return;
    }

    // Prepare data for Excel
    const excelData = registrations.map((reg: any) => ({
      'ID': reg.id,
      'Nama': reg.name,
      'WhatsApp': reg.whatsapp,
      'Provinsi': reg.province || '',
      'Kota/Kabupaten': reg.city || '',
      'Kecamatan': reg.district || '',
      'Bidang Pengajaran': reg.field,
      'Jenjang': (() => {
        try {
          const levels = JSON.parse(reg.levels);
          return levels.join(', ');
        } catch {
          return reg.levels;
        }
      })(),
      'Pengalaman': reg.experience,
      'Tanggal Registrasi': new Date(reg.created_at).toLocaleString('id-ID'),
    }));

    // Create workbook and worksheet
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(excelData);

    // Set column widths
    const colWidths = [
      { wch: 5 },  // ID
      { wch: 20 }, // Nama
      { wch: 15 }, // WhatsApp
      { wch: 15 }, // Provinsi
      { wch: 20 }, // Kota/Kabupaten
      { wch: 15 }, // Kecamatan
      { wch: 20 }, // Bidang Pengajaran
      { wch: 25 }, // Jenjang
      { wch: 50 }, // Pengalaman
      { wch: 20 }, // Tanggal Registrasi
    ];
    ws['!cols'] = colWidths;

    // Add worksheet to workbook
    XLSX.utils.book_append_sheet(wb, ws, 'Registrations');

    // Generate filename with current date
    const now = new Date();
    const filename = `registrations_${now.getFullYear()}${(now.getMonth() + 1).toString().padStart(2, '0')}${now.getDate().toString().padStart(2, '0')}.xlsx`;

    // Save file
    XLSX.writeFile(wb, filename);
  };

  // Reset messages after 5 seconds
  useEffect(() => {
    if (error || success) {
      const timer = setTimeout(() => {
        setError(null);
        setSuccess(null);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [error, success]);

  // Drag & Drop Handlers untuk Testimonials
  const handleTestimonialDragStart = (e: React.DragEvent<HTMLDivElement>, index: number) => {
    setDraggedTestimonialIndex(index);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleTestimonialDragOver = (e: React.DragEvent<HTMLDivElement>, index: number) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleTestimonialDrop = (e: React.DragEvent<HTMLDivElement>, targetIndex: number) => {
    e.preventDefault();

    if (draggedTestimonialIndex === null || draggedTestimonialIndex === targetIndex) return;

    const newTestimonials = [...testimonials];
    const [draggedItem] = newTestimonials.splice(draggedTestimonialIndex, 1);
    newTestimonials.splice(targetIndex, 0, draggedItem);

    setTestimonials(newTestimonials);
    setDraggedTestimonialIndex(null);
  };

  // Handle file upload untuk testimonial images
  const handleFileUpload = (index: number, file: File) => {
    // Validasi file size (max 2MB)
    if (file.size > 2 * 1024 * 1024) {
      alert('File terlalu besar. Maksimal 2MB');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const base64 = e.target?.result as string;
      const copy = [...testimonials];
      copy[index] = { ...copy[index], image: base64 };
      setTestimonials(copy);
    };
    reader.onerror = () => {
      alert('Gagal membaca file');
    };
    reader.readAsDataURL(file);
  };

  // Handle drag over untuk file upload
  const handleFileDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.currentTarget.style.backgroundColor = '#f0f9ff';
  };

  // Handle drag leave untuk file upload
  const handleFileDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.currentTarget.style.backgroundColor = '#f8f9fa';
  };

  // Handle file drop
  const handleFileDrop = (e: React.DragEvent<HTMLDivElement>, index: number) => {
    e.preventDefault();
    e.currentTarget.style.backgroundColor = '#f8f9fa';

    const files = e.dataTransfer.files;
    if (files.length > 0) {
      const file = files[0];
      if (file.type.startsWith('image/')) {
        handleFileUpload(index, file);
      } else {
        alert('Harap upload file gambar (JPEG, PNG, etc.)');
      }
    }
  };

  // Handle file input change
  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>, index: number) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileUpload(index, file);
    }
    // Reset input value untuk allow memilih file yang sama lagi
    e.target.value = '';
  };

  // Remove image
  const removeImage = (index: number) => {
    const copy = [...testimonials];
    copy[index] = { ...copy[index], image: '' };
    setTestimonials(copy);
  };

  // Generic save function dengan error handling yang lebih baik
  const handleSave = async (saveFunction: () => Promise<void>, successMessage: string) => {
    setSaving(true);
    setError(null);
    setSuccess(null);

    try {
      console.log('Starting save operation...');
      await saveFunction();
      setSuccess(successMessage);
      console.log('Save operation completed successfully');
    } catch (e: any) {
      console.error('Save operation failed:', e);
      const errorMessage = e?.message || 'Gagal menyimpan';

      // Berikan pesan error yang lebih spesifik
      if (errorMessage.includes('Failed to fetch') || errorMessage.includes('Network error')) {
        setError('Koneksi ke server gagal. Pastikan server backend berjalan dan dapat diakses.');
      } else if (errorMessage.includes('Failed to update content')) {
        setError('Server menolak permintaan. Periksa konsol browser untuk detail lebih lanjut.');
      } else {
        setError(errorMessage);
      }
    } finally {
      setSaving(false);
    }
  };

  const onSaveHero = async () => {
    const payloadHero: any = {};
    Object.entries(hero).forEach(([k, v]) => {
      if (typeof v === 'string' && v.trim() !== '') (payloadHero as any)[k] = v;
    });

    if (Object.keys(payloadHero).length === 0) {
      setError('Tidak ada perubahan Hero untuk disimpan');
      return;
    }

    await handleSave(async () => {
      await updateContent({
        hero: payloadHero,
        benefits: content.benefits || [],
        teachingFields: content.teachingFields || [],
        testimonials: content.testimonials || [],
        registration: content.registration || {},
        howToJoin: content.howToJoin || {},
        footer: content.footer || {},
      });
      await refresh();
    }, 'Hero berhasil disimpan!');
  };

  const onSaveFooter = async () => {
    const payload: any = {};
    const text = (footerText || '').trim();
    const email = (footerEmail || '').trim();
    const whatsapp = (footerWhatsapp || '').trim();
    const address = (footerAddress || '').trim();
    const adminWhatsapp = (footerAdminWhatsapp || '').trim();
    const adminWhatsappMessage = (footerAdminWhatsappMessage || '').trim();

    if (text) payload.text = text;
    if (email) payload.email = email;
    if (whatsapp) payload.whatsapp = whatsapp;
    if (address) payload.address = address;
    if (adminWhatsapp) payload.adminWhatsapp = adminWhatsapp;
    if (adminWhatsappMessage) payload.adminWhatsappMessage = adminWhatsappMessage;

    if (Object.keys(payload).length === 0) {
      setError('Isi minimal satu field footer untuk disimpan');
      return;
    }

    await handleSave(async () => {
      await updateContent({
        hero: content.hero || {},
        benefits: content.benefits || [],
        teachingFields: content.teachingFields || [],
        testimonials: content.testimonials || [],
        registration: content.registration || {},
        howToJoin: content.howToJoin || {},
        footer: payload,
      });
      await refresh();
    }, 'Footer berhasil disimpan!');
  };

  const handleLogout = () => {
    logout();
  };

  const onSaveBenefits = async () => {
    const cleaned = benefits
      .map((b) => ({
        title: (b.title || '').trim(),
        description: (b.description || '').trim() || undefined,
        icon: b.icon || undefined,
        iconLabel: b.iconLabel || undefined,
      }))
      .filter((b) => b.title);

    if (cleaned.length === 0) {
      setError('Tidak ada Benefits valid untuk disimpan');
      return;
    }

    await handleSave(async () => {
      await updateContent({
        hero: content.hero || {},
        benefits: cleaned,
        teachingFields: content.teachingFields || [],
        testimonials: content.testimonials || [],
        registration: content.registration || {},
        howToJoin: content.howToJoin || {},
        footer: content.footer || {},
      });
      await refresh();
    }, 'Benefits berhasil disimpan!');
  };

  const onSaveTeachingFields = async () => {
    const cleaned = teachingFields
      .map((f) => {
        const title = (f?.title || '').trim();
        const description = (f?.description || '').trim();
        const item: any = {};
        if (title) item.title = title;
        if (description) item.description = description;
        if (f.icon) item.icon = f.icon;
        if (f.iconLabel) item.iconLabel = f.iconLabel;
        return item;
      })
      .filter((f) => f.title);

    if (cleaned.length === 0) {
      setError('Tidak ada Teaching Fields valid untuk disimpan');
      return;
    }

    await handleSave(async () => {
      await updateContent({
        hero: content.hero || {},
        benefits: content.benefits || [],
        teachingFields: cleaned,
        testimonials: content.testimonials || [],
        registration: content.registration || {},
        howToJoin: content.howToJoin || {},
        footer: content.footer || {},
      });
      await refresh();
    }, 'Teaching Fields berhasil disimpan!');
  };

  const onSaveTestimonials = async () => {
    const cleaned = testimonials
      .map((t: any) => {
        const name = (t?.name || '').trim();
        const text = (t?.text || '').trim();
        const role = (t?.role || '').trim();
        const image = t?.image || '';
        const imageUrl = (t?.imageUrl || '').trim();

        if (!name || !text) {
          return null;
        }

        const base: any = { name, text };
        if (role) base.role = role;
        if (image) base.image = image;
        if (imageUrl) base.imageUrl = imageUrl;
        return base;
      })
      .filter((t): t is any => t !== null);

    if (cleaned.length === 0) {
      setError('Tidak ada Testimonials valid untuk disimpan. Pastikan Name dan Text diisi.');
      return;
    }

    await handleSave(async () => {
      await updateContent({
        hero: content.hero || {},
        benefits: content.benefits || [],
        teachingFields: content.teachingFields || [],
        testimonials: cleaned,
        registration: content.registration || {},
        howToJoin: content.howToJoin || {},
        footer: content.footer || {},
      });
      await refresh();
    }, 'Testimonials berhasil disimpan!');
  };

  // Responsive styles
  const containerStyle = {
    minHeight: '100vh',
    background: '#f7f8fa',
    fontFamily: 'Arial, sans-serif',
    padding: '1rem 0.5rem',
    boxSizing: 'border-box' as const,
  };

  const contentStyle = {
    maxWidth: '100%',
    margin: '0 auto',
    background: '#fff',
    padding: '1rem',
    borderRadius: '10px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
    boxSizing: 'border-box' as const,
  };

  const headerStyle = {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '1rem',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '1.5rem',
    paddingBottom: '1rem',
    borderBottom: '1px solid #e0e0e0',
  };

  const tabContainerStyle = {
    display: 'flex',
    gap: '8px',
    marginBottom: '1.5rem',
    borderBottom: '1px solid #e0e0e0',
    overflowX: 'auto' as const,
    paddingBottom: '4px',
    scrollbarWidth: 'none' as const,
    msOverflowStyle: 'none' as const,
  };

  const tabButtonStyle = (isActive: boolean) => ({
    padding: '10px 12px',
    border: 'none',
    background: 'none',
    borderBottom: isActive ? '3px solid #2563eb' : '3px solid transparent',
    fontWeight: 700,
    color: isActive ? '#2563eb' : '#555',
    cursor: 'pointer',
    whiteSpace: 'nowrap' as const,
    flexShrink: 0,
    fontSize: '14px',
  });

  const inputStyle = {
    width: '100%',
    padding: '10px',
    borderRadius: '6px',
    border: '1px solid #ccc',
    outline: 'none',
    fontSize: '14px',
    boxSizing: 'border-box' as const,
  };

  const buttonStyle = {
    padding: '12px',
    backgroundColor: '#007bff',
    color: '#fff',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
    fontWeight: 600,
    transition: 'background-color 0.3s',
    fontSize: '15px',
    width: '100%',
    boxSizing: 'border-box' as const,
  };

  const disabledButtonStyle = {
    ...buttonStyle,
    backgroundColor: '#999',
    cursor: 'not-allowed',
  };

  // Responsive grid untuk benefits dan teaching fields
  const responsiveGridStyle = {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
    gap: '12px',
    marginBottom: '16px',
  };

  const responsiveItemStyle = {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '8px',
    padding: '12px',
    border: '1px solid #e0e0e0',
    borderRadius: '8px',
    backgroundColor: '#f9f9f9',
  };

  return (
    <div style={containerStyle}>
      <div style={contentStyle}>
        {/* Header */}
        <div style={headerStyle}>
          <div style={{ width: '100%' }}>
            <h1 style={{ margin: 0, color: '#333', fontSize: '1.5rem', textAlign: 'center' }}>
              Dashboard Admin
            </h1>
            <p style={{ margin: '0.5rem 0 0 0', color: '#777', fontSize: '0.95rem', textAlign: 'center' }}>
              Selamat datang, <b>{user}</b>
            </p>
          </div>
          <button
            onClick={handleLogout}
            style={{
              padding: '10px 20px',
              backgroundColor: '#dc3545',
              color: '#fff',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              fontWeight: 600,
              transition: 'background-color 0.3s',
              width: '100%',
              maxWidth: '200px',
              alignSelf: 'center',
            }}
          >
            Logout
          </button>
        </div>

        {/* Success Message */}
        {success && (
          <div
            style={{
              color: '#155724',
              fontSize: 14,
              marginBottom: '1rem',
              padding: '12px',
              backgroundColor: '#d4edda',
              border: '1px solid #c3e6cb',
              borderRadius: '6px',
            }}
          >
            ✅ {success}
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div
            style={{
              color: '#721c24',
              fontSize: 14,
              marginBottom: '1rem',
              padding: '12px',
              backgroundColor: '#f8d7da',
              border: '1px solid #f5c6cb',
              borderRadius: '6px',
            }}
          >
            ❌ {error}
          </div>
        )}

        {/* Tabs */}
        <div style={tabContainerStyle}>
          <button
            onClick={() => setTab('registrations')}
            style={tabButtonStyle(tab === 'registrations')}
          >
            Registrations
          </button>
          <button
            onClick={() => setTab('hero')}
            style={tabButtonStyle(tab === 'hero')}
          >
            Hero
          </button>
          <button
            onClick={() => setTab('benefits')}
            style={tabButtonStyle(tab === 'benefits')}
          >
            Benefits
          </button>
          <button
            onClick={() => setTab('teachingFields')}
            style={tabButtonStyle(tab === 'teachingFields')}
          >
            Teaching Fields
          </button>
          <button
            onClick={() => setTab('testimonials')}
            style={tabButtonStyle(tab === 'testimonials')}
          >
            Testimonials
          </button>
          <button
            onClick={() => setTab('footer')}
            style={tabButtonStyle(tab === 'footer')}
          >
            Footer
          </button>
        </div>

        {tab === 'hero' && (
          <section>
            <h2 style={{ color: '#333', marginBottom: '1.5rem', fontSize: '1.4rem' }}>
              Edit Hero Section
            </h2>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label
                  style={{
                    display: 'block',
                    marginBottom: 6,
                    fontSize: 14,
                    color: '#555',
                    fontWeight: 600,
                  }}
                >
                  Title
                </label>
                <input
                  placeholder="Gabung Jadi Tentor Profesional Di"
                  value={hero.title}
                  onChange={(e) => setHero({ ...hero, title: e.target.value })}
                  style={inputStyle}
                />
              </div>

              <div>
                <label
                  style={{
                    display: 'block',
                    marginBottom: 6,
                    fontSize: 14,
                    color: '#555',
                    fontWeight: 600,
                  }}
                >
                  Subtitle
                </label>
                <input
                  placeholder="Ajar siswa dari jenjang TK, SD, SMP, SMA/SMK hingga Mahasiswa dengan sistem fleksibel dan penghasilan kompetitif."
                  value={hero.subtitle}
                  onChange={(e) => setHero({ ...hero, subtitle: e.target.value })}
                  style={inputStyle}
                />
              </div>

              <div>
                <label
                  style={{
                    display: 'block',
                    marginBottom: 6,
                    fontSize: 14,
                    color: '#555',
                    fontWeight: 600,
                  }}
                >
                  CTA Text
                </label>
                <input
                  placeholder="Daftar Jadi Tentor Sekarang"
                  value={hero.ctaText}
                  onChange={(e) => setHero({ ...hero, ctaText: e.target.value })}
                  style={inputStyle}
                />
              </div>

              <div>
                <label
                  style={{
                    display: 'block',
                    marginBottom: 6,
                    fontSize: 14,
                    color: '#555',
                    fontWeight: 600,
                  }}
                >
                  Image URL
                </label>
                <input
                  placeholder="https://..."
                  value={hero.imageUrl || ''}
                  onChange={(e) => setHero({ ...hero, imageUrl: e.target.value })}
                  style={inputStyle}
                />
              </div>

              <div>
                <label
                  style={{
                    display: 'block',
                    marginBottom: 6,
                    fontSize: 14,
                    color: '#555',
                    fontWeight: 600,
                  }}
                >
                  Brand Name
                </label>
                <input
                  placeholder="BimbelCerdas"
                  value={hero.brandName || ''}
                  onChange={(e) => setHero({ ...hero, brandName: e.target.value })}
                  style={inputStyle}
                />
              </div>

              <div>
                <label
                  style={{
                    display: 'block',
                    marginBottom: 6,
                    fontSize: 14,
                    color: '#555',
                    fontWeight: 600,
                  }}
                >
                  Highlight Count Text
                </label>
                <input
                  placeholder="5000+"
                  value={hero.highlightCountText || ''}
                  onChange={(e) => setHero({ ...hero, highlightCountText: e.target.value })}
                  style={inputStyle}
                />
              </div>
            </div>

            <button
              onClick={onSaveHero}
              disabled={saving}
              style={saving ? disabledButtonStyle : buttonStyle}
            >
              {saving ? 'Menyimpan...' : 'Simpan Hero'}
            </button>
          </section>
        )}

        {tab === 'teachingFields' && (
          <section>
            <h2 style={{ color: '#333', marginBottom: '1.5rem', fontSize: '1.4rem' }}>
              Edit Teaching Fields
            </h2>

            <div style={responsiveGridStyle}>
              {teachingFields.map((f: any, i: number) => (
                <div key={i} style={responsiveItemStyle}>
                  <input
                    placeholder="Title (wajib)"
                    value={f.title || ''}
                    onChange={(e) => {
                      const copy = [...teachingFields];
                      copy[i] = { ...copy[i], title: e.target.value };
                      setTeachingFields(copy);
                    }}
                    style={inputStyle}
                  />

                  <input
                    placeholder="Deskripsi"
                    value={f.description || ''}
                    onChange={(e) => {
                      const copy = [...teachingFields];
                      copy[i] = { ...copy[i], description: e.target.value };
                      setTeachingFields(copy);
                    }}
                    style={inputStyle}
                  />

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                      <select
                        value={f.icon || ''}
                        onChange={(e) => {
                          const copy = [...teachingFields];
                          copy[i] = { ...copy[i], icon: e.target.value };
                          setTeachingFields(copy);
                        }}
                        style={{ flex: 1, padding: '10px', borderRadius: 6, border: '1px solid #ccc' }}
                      >
                        <option value="">Pilih Icon</option>
                        <option value="BookOpen">BookOpen</option>
                        <option value="Dumbbell">Dumbbell</option>
                        <option value="Music">Music</option>
                        <option value="Calculator">Calculator</option>
                        <option value="PenTool">PenTool</option>
                        <option value="FileText">FileText</option>
                        <option value="Languages">Languages</option>
                      </select>
                      <div style={{ width: 40, height: 40, background: '#2563eb', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        {(() => {
                          const name = f.icon || '';
                          const IconComp = name === 'BookOpen' ? BookOpen
                            : name === 'Dumbbell' ? Dumbbell
                              : name === 'Music' ? Music
                                : name === 'Calculator' ? Calculator
                                  : name === 'PenTool' ? PenTool
                                    : name === 'FileText' ? FileText
                                      : name === 'Languages' ? Languages
                                        : BookOpen;
                          return <IconComp size={20} color="#fff" />;
                        })()}
                      </div>
                    </div>
                    <input
                      placeholder="Keterangan Icon (opsional)"
                      value={f.iconLabel || ''}
                      onChange={(e) => {
                        const copy = [...teachingFields];
                        copy[i] = { ...copy[i], iconLabel: e.target.value };
                        setTeachingFields(copy);
                      }}
                      style={inputStyle}
                    />
                  </div>

                  <button
                    onClick={() => {
                      if (confirm('Hapus field ini?')) {
                        setTeachingFields((prev: any[]) => prev.filter((_, idx) => idx !== i));
                      }
                    }}
                    style={{ padding: '10px 14px', background: '#dc3545', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer' }}
                  >
                    Hapus
                  </button>
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button
                onClick={() => setTeachingFields((prev: any[]) => [...prev, { title: '', description: '', icon: '', iconLabel: '' }])}
                style={{ padding: '10px 14px', background: '#198754', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer' }}
              >
                Tambah Field
              </button>
              <button
                onClick={async () => { setTeachingFields(content.teachingFields || []); }}
                style={{ padding: '10px 14px', background: '#6c757d', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer' }}
              >
                Reset Perubahan
              </button>
            </div>

            {/* Validasi sederhana: title wajib diisi */}
            {teachingFields.some((f: any) => !f?.title?.trim()) && (
              <div style={{ color: '#856404', fontSize: 14, marginTop: '1rem', padding: '10px', backgroundColor: '#fff3cd', border: '1px solid #ffeeba', borderRadius: '6px' }}>
                Beberapa field belum memiliki Title. Harap isi Title sebelum menyimpan.
              </div>
            )}

            <div style={{ display: 'flex', gap: 8, marginTop: '1.5rem', flexDirection: 'column' }}>
              <button
                onClick={onSaveTeachingFields}
                disabled={saving || teachingFields.some((f: any) => !f?.title?.trim())}
                style={saving || teachingFields.some((f: any) => !f?.title?.trim()) ? disabledButtonStyle : buttonStyle}
              >
                {saving ? 'Menyimpan...' : 'Simpan Teaching Fields'}
              </button>
              <button
                onClick={async () => { await refresh(); setTeachingFields(content.teachingFields || []); }}
                disabled={saving}
                style={{
                  padding: '12px',
                  backgroundColor: '#6c757d',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontWeight: 600,
                  fontSize: '15px',
                  width: '100%',
                  boxSizing: 'border-box' as const,
                }}
              >
                Muat Ulang dari Server
              </button>
            </div>
          </section>
        )}

        {tab === 'benefits' && (
          <section>
            <h2 style={{ color: '#333', marginBottom: '1.5rem', fontSize: '1.4rem' }}>
              Edit Benefits
            </h2>

            <div style={responsiveGridStyle}>
              {benefits.map((b, i) => {
                const iconName = b.icon || '';
                const IconComp = iconName === 'Clock' ? Clock
                  : iconName === 'DollarSign' ? DollarSign
                    : iconName === 'Users' ? Users
                      : iconName === 'HeartHandshake' ? HeartHandshake
                        : iconName === 'Headphones' ? Headphones
                          : Clock;
                return (
                  <div key={i} style={responsiveItemStyle}>
                    <input
                      placeholder="Judul (wajib)"
                      value={b.title || ''}
                      onChange={(e) => {
                        const copy = [...benefits];
                        copy[i] = { ...copy[i], title: e.target.value };
                        setBenefits(copy);
                      }}
                      style={inputStyle}
                    />

                    <input
                      placeholder="Deskripsi"
                      value={b.description || ''}
                      onChange={(e) => {
                        const copy = [...benefits];
                        copy[i] = { ...copy[i], description: e.target.value };
                        setBenefits(copy);
                      }}
                      style={inputStyle}
                    />

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                        <select
                          value={b.icon || ''}
                          onChange={(e) => {
                            const copy = [...benefits];
                            copy[i] = { ...copy[i], icon: e.target.value };
                            setBenefits(copy);
                          }}
                          style={{ flex: 1, padding: '10px', borderRadius: 6, border: '1px solid #ccc' }}
                        >
                          <option value="">Pilih Icon</option>
                          <option value="Clock">Clock</option>
                          <option value="DollarSign">DollarSign</option>
                          <option value="Users">Users</option>
                          <option value="HeartHandshake">HeartHandshake</option>
                          <option value="Headphones">Headphones</option>
                        </select>
                        <div style={{ width: 40, height: 40, background: '#2563eb', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <IconComp size={20} color="#fff" />
                        </div>
                      </div>
                      <input
                        placeholder="Keterangan Icon (opsional)"
                        value={b.iconLabel || ''}
                        onChange={(e) => {
                          const copy = [...benefits];
                          copy[i] = { ...copy[i], iconLabel: e.target.value };
                          setBenefits(copy);
                        }}
                        style={inputStyle}
                      />
                    </div>

                    <button
                      onClick={() => {
                        if (confirm('Hapus benefit ini?')) {
                          setBenefits((prev: any[]) => prev.filter((_, idx) => idx !== i));
                        }
                      }}
                      style={{ padding: '10px 14px', background: '#dc3545', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer' }}
                    >
                      Hapus
                    </button>
                  </div>
                );
              })}
            </div>

            <div style={{ display: 'flex', gap: 8, marginTop: 8, flexWrap: 'wrap' }}>
              <button
                onClick={() => setBenefits((prev: any[]) => [...prev, { title: '', description: '' }])}
                style={{ padding: '10px 14px', background: '#198754', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer' }}
              >
                Tambah Benefit
              </button>
              <button
                onClick={async () => { setBenefits(content.benefits || []); }}
                style={{ padding: '10px 14px', background: '#6c757d', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer' }}
              >
                Reset Perubahan
              </button>
            </div>

            {/* Validasi sederhana: judul wajib diisi */}
            {benefits.some((b: any) => !b?.title?.trim()) && (
              <div style={{ color: '#856404', fontSize: 14, marginTop: '1rem', padding: '10px', backgroundColor: '#fff3cd', border: '1px solid #ffeeba', borderRadius: '6px' }}>
                Beberapa item belum memiliki Title. Harap isi Title sebelum menyimpan.
              </div>
            )}

            <div style={{ display: 'flex', gap: 8, marginTop: '1.5rem', flexDirection: 'column' }}>
              <button
                onClick={onSaveBenefits}
                disabled={saving || benefits.some((b: any) => !b?.title?.trim())}
                style={saving || benefits.some((b: any) => !b?.title?.trim()) ? disabledButtonStyle : buttonStyle}
              >
                {saving ? 'Menyimpan...' : 'Simpan Benefits'}
              </button>
              <button
                onClick={async () => { await refresh(); setBenefits(content.benefits || []); }}
                disabled={saving}
                style={{
                  padding: '12px',
                  backgroundColor: '#6c757d',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontWeight: 600,
                  fontSize: '15px',
                  width: '100%',
                  boxSizing: 'border-box' as const,
                }}
              >
                Muat Ulang dari Server
              </button>
            </div>
          </section>
        )}

        {tab === 'testimonials' && (
          <section>
            <h2 style={{ color: '#333', marginBottom: '1.5rem', fontSize: '1.4rem' }}>
              Edit Testimonials
            </h2>

            <div style={{
              background: '#f8f9fa',
              padding: '12px',
              borderRadius: '8px',
              marginBottom: '16px',
              border: '1px dashed #dee2e6'
            }}>
              <p style={{ margin: 0, color: '#6c757d', fontSize: '14px' }}>
                💡 <strong>Drag & Drop:</strong> Klik dan tahan card testimonial, lalu seret ke posisi yang diinginkan untuk mengubah urutan tampilan.
              </p>
              <p style={{ margin: '8px 0 0 0', color: '#6c757d', fontSize: '14px' }}>
                🖼️ <strong>Upload Gambar:</strong> Gunakan drag & drop atau klik untuk upload gambar, atau masukkan URL gambar langsung.
              </p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {testimonials.map((t, i) => (
                <div
                  key={i}
                  draggable
                  onDragStart={(e) => handleTestimonialDragStart(e, i)}
                  onDragOver={(e) => handleTestimonialDragOver(e, i)}
                  onDrop={(e) => handleTestimonialDrop(e, i)}
                  onDragEnd={() => setDraggedTestimonialIndex(null)}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 12,
                    marginBottom: 12,
                    alignItems: 'start',
                    padding: '12px',
                    backgroundColor: draggedTestimonialIndex === i ? '#e3f2fd' : '#fff',
                    border: draggedTestimonialIndex === i ? '2px dashed #2196f3' : '1px solid #dee2e6',
                    borderRadius: '8px',
                    cursor: 'grab',
                    transition: 'all 0.2s ease',
                    opacity: draggedTestimonialIndex === i ? 0.7 : 1
                  }}
                >
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', width: '100%' }}>
                    <input
                      placeholder="Nama"
                      value={t.name || ''}
                      onChange={(e) => {
                        const copy = [...testimonials];
                        copy[i] = { ...copy[i], name: e.target.value };
                        setTestimonials(copy);
                      }}
                      style={inputStyle}
                    />

                    <input
                      placeholder="bidang / role"
                      value={t.role || ''}
                      onChange={(e) => {
                        const copy = [...testimonials];
                        copy[i] = { ...copy[i], role: e.target.value };
                        setTestimonials(copy);
                      }}
                      style={inputStyle}
                    />

                    <textarea
                      placeholder="pesan"
                      value={t.text || ''}
                      onChange={(e) => {
                        const copy = [...testimonials];
                        copy[i] = { ...copy[i], text: e.target.value };
                        setTestimonials(copy);
                      }}
                      style={{
                        ...inputStyle,
                        resize: 'vertical',
                        minHeight: '80px',
                        fontFamily: 'inherit'
                      }}
                      rows={3}
                    />
                  </div>

                  {/* Image Upload & URL Section */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8, width: '100%' }}>
                    {/* Image URL Input */}
                    <div>
                      <label style={{ display: 'block', marginBottom: 4, fontSize: 12, color: '#555', fontWeight: 600 }}>
                        Image URL
                      </label>
                      <input
                        placeholder="https://example.com/image.jpg"
                        value={t.imageUrl || ''}
                        onChange={(e) => {
                          const copy = [...testimonials];
                          copy[i] = { ...copy[i], imageUrl: e.target.value };
                          setTestimonials(copy);
                        }}
                        style={inputStyle}
                      />
                    </div>

                    {/* Divider */}
                    <div style={{ textAlign: 'center', fontSize: '12px', color: '#6c757d', position: 'relative' }}>
                      <span style={{ background: '#fff', padding: '0 8px', zIndex: 1, position: 'relative' }}>
                        atau
                      </span>
                      <div style={{ position: 'absolute', top: '50%', left: 0, right: 0, height: '1px', background: '#dee2e6', zIndex: 0 }}></div>
                    </div>

                    {/* Drag & Drop File Upload */}
                    {t.image ? (
                      <div style={{ position: 'relative', display: 'inline-block', width: '100%' }}>
                        <img
                          src={t.image}
                          alt="Preview"
                          style={{
                            width: '100%',
                            height: '120px',
                            objectFit: 'cover',
                            borderRadius: '6px',
                            border: '1px solid #dee2e6'
                          }}
                        />
                        <button
                          onClick={() => {
                            const copy = [...testimonials];
                            copy[i] = { ...copy[i], image: '' };
                            setTestimonials(copy);
                          }}
                          style={{
                            position: 'absolute',
                            top: '-8px',
                            right: '-8px',
                            background: '#dc3545',
                            color: 'white',
                            border: 'none',
                            borderRadius: '50%',
                            width: '24px',
                            height: '24px',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '12px'
                          }}
                        >
                          <X size={14} />
                        </button>
                        <div style={{ fontSize: '10px', color: '#6c757d', textAlign: 'center', marginTop: '4px' }}>
                          Uploaded Image
                        </div>
                      </div>
                    ) : (
                      <div
                        onDragOver={handleFileDragOver}
                        onDragLeave={handleFileDragLeave}
                        onDrop={(e) => handleFileDrop(e, i)}
                        style={{
                          border: '2px dashed #dee2e6',
                          borderRadius: '6px',
                          padding: '20px',
                          textAlign: 'center',
                          backgroundColor: '#f8f9fa',
                          cursor: 'pointer',
                          transition: 'background-color 0.2s'
                        }}
                        onClick={() => document.getElementById(`file-input-${i}`)?.click()}
                      >
                        <Upload size={24} color="#6c757d" style={{ marginBottom: '8px' }} />
                        <div style={{ fontSize: '14px', color: '#6c757d', lineHeight: '1.3' }}>
                          <div>Drag & drop</div>
                          <div>atau klik untuk upload</div>
                          <div style={{ fontSize: '12px', marginTop: '4px', color: '#868e96' }}>Max 2MB</div>
                        </div>
                        <input
                          id={`file-input-${i}`}
                          type="file"
                          accept="image/*"
                          style={{ display: 'none' }}
                          onChange={(e) => handleFileInputChange(e, i)}
                        />
                      </div>
                    )}

                    {/* Image Preview */}
                    {(t.imageUrl || t.image) && (
                      <div style={{ marginTop: '8px' }}>
                        <div style={{ fontSize: '11px', color: '#555', fontWeight: 600, marginBottom: '4px' }}>
                          Preview:
                        </div>
                        <img
                          src={t.imageUrl || t.image}
                          alt="Preview"
                          style={{
                            width: '100%',
                            height: '80px',
                            objectFit: 'cover',
                            borderRadius: '4px',
                            border: '1px solid #dee2e6'
                          }}
                          onError={(e) => {
                            // Fallback jika gambar error
                            e.currentTarget.style.display = 'none';
                          }}
                        />
                      </div>
                    )}
                  </div>

                  <div style={{ display: 'flex', gap: 8, width: '100%', justifyContent: 'space-between' }}>
                    <div style={{
                      padding: '8px 12px',
                      background: '#6c757d',
                      color: '#fff',
                      borderRadius: 4,
                      textAlign: 'center',
                      fontSize: '12px',
                      cursor: 'grab',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px'
                    }}>
                      ⋮⋮ Drag
                    </div>
                    <button
                      onClick={() => {
                        if (confirm('Hapus testimonial ini?')) {
                          setTestimonials((prev: any[]) => prev.filter((_, idx) => idx !== i));
                        }
                      }}
                      style={{
                        padding: '8px 12px',
                        background: '#dc3545',
                        color: '#fff',
                        border: 'none',
                        borderRadius: 6,
                        cursor: 'pointer',
                        fontSize: '12px'
                      }}
                    >
                      Hapus
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', gap: 8, marginTop: 8, flexWrap: 'wrap' }}>
              <button
                onClick={() => setTestimonials((prev: any[]) => [...prev, { name: '', role: '', text: '', image: '', imageUrl: '' }])}
                style={{
                  padding: '10px 14px',
                  background: '#198754',
                  color: '#fff',
                  border: 'none',
                  borderRadius: 6,
                  cursor: 'pointer'
                }}
              >
                Tambah Testimonial
              </button>
              <button
                onClick={async () => { setTestimonials(content.testimonials || []); }}
                style={{
                  padding: '10px 14px',
                  background: '#6c757d',
                  color: '#fff',
                  border: 'none',
                  borderRadius: 6,
                  cursor: 'pointer'
                }}
              >
                Reset Perubahan
              </button>
            </div>

            {/* Validasi */}
            {testimonials.some((t: any) => !t?.name?.trim() || !t?.text?.trim()) && (
              <div style={{ color: '#856404', fontSize: 14, marginTop: '1rem', padding: '10px', backgroundColor: '#fff3cd', border: '1px solid #ffeeba', borderRadius: '6px' }}>
                Beberapa testimonial belum memiliki Name atau Text. Harap isi field yang wajib sebelum menyimpan.
              </div>
            )}

            <div style={{ display: 'flex', gap: 8, marginTop: '1.5rem', flexDirection: 'column' }}>
              <button
                onClick={onSaveTestimonials}
                disabled={saving}
                style={saving ? disabledButtonStyle : buttonStyle}
              >
                {saving ? 'Menyimpan...' : 'Simpan Testimonials'}
              </button>
              <button
                onClick={async () => { await refresh(); setTestimonials(content.testimonials || []); }}
                disabled={saving}
                style={{
                  padding: '12px',
                  backgroundColor: '#6c757d',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontWeight: 600,
                  fontSize: '15px',
                  width: '100%',
                  boxSizing: 'border-box' as const,
                }}
              >
                Muat Ulang dari Server
              </button>
            </div>
          </section>
        )}

        {tab === 'footer' && (
          <section>
            <h2 style={{ color: '#333', marginBottom: '1.5rem', fontSize: '1.4rem' }}>
              Edit Footer Text
            </h2>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', marginBottom: 6, fontSize: 14, color: '#555', fontWeight: 600 }}>Email</label>
                <input value={footerEmail} onChange={(e) => setFooterEmail(e.target.value)} placeholder="info@bimbelcerdas.com" style={inputStyle} />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: 6, fontSize: 14, color: '#555', fontWeight: 600 }}>Nomor WhatsApp kirim form</label>
                <input value={footerWhatsapp} onChange={(e) => setFooterWhatsapp(e.target.value)} placeholder="628123456789" style={inputStyle} />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: 6, fontSize: 14, color: '#555', fontWeight: 600 }}>Alamat</label>
                <input value={footerAddress} onChange={(e) => setFooterAddress(e.target.value)} placeholder="Jakarta, Indonesia" style={inputStyle} />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: 6, fontSize: 14, color: '#555', fontWeight: 600 }}>Nomor WA Admin (untuk tombol Chat Admin)</label>
                <input value={footerAdminWhatsapp} onChange={(e) => setFooterAdminWhatsapp(e.target.value)} placeholder="628123456789" style={inputStyle} />
              </div>

              {/* TAMBAHAN BARU: Form untuk Pesan WhatsApp Admin */}
              <div>
                <label style={{ display: 'block', marginBottom: 6, fontSize: 14, color: '#555', fontWeight: 600 }}>
                  Pesan WhatsApp Admin
                </label>
                <textarea
                  value={footerAdminWhatsappMessage}
                  onChange={(e) => setFooterAdminWhatsappMessage(e.target.value)}
                  rows={3}
                  style={inputStyle}
                  placeholder="Halo cs BimbelCerdas, saya ingin bertanya mengenai layanan bimbingan belajar."
                />
                <p style={{
                  fontSize: 12,
                  color: '#6c757d',
                  marginTop: 6,
                  marginBottom: 0,
                  fontStyle: 'italic'
                }}>
                  💡 Pesan ini akan otomatis terisi di WhatsApp ketika pengunjung klik tombol "Chat Admin di WhatsApp"
                </p>
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: 6, fontSize: 14, color: '#555', fontWeight: 600 }}>Footer Text (Jam Operasional)</label>
                <textarea
                  value={footerText}
                  onChange={(e) => setFooterText(e.target.value)}
                  rows={4}
                  style={inputStyle}
                  placeholder="Masukkan teks footer (misal jam operasional, catatan, dsb.)"
                />
              </div>
            </div>

            <div style={{ display: 'flex', gap: 8, marginTop: '1.5rem', flexDirection: 'column' }}>
              <button onClick={onSaveFooter} disabled={saving} style={saving ? disabledButtonStyle : buttonStyle}>
                {saving ? 'Menyimpan...' : 'Simpan Footer'}
              </button>
              <button
                onClick={async () => {
                  await refresh();
                  setFooterText(content.footer?.text || '');
                  setFooterEmail((content.footer as any)?.email || '');
                  setFooterWhatsapp((content.footer as any)?.whatsapp || '');
                  setFooterAddress((content.footer as any)?.address || '');
                  setFooterAdminWhatsapp((content.footer as any)?.adminWhatsapp || '');
                  setFooterAdminWhatsappMessage((content.footer as any)?.adminWhatsappMessage || '');
                }}
                disabled={saving}
                style={{
                  padding: '12px',
                  backgroundColor: '#6c757d',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontWeight: 600,
                  fontSize: '15px',
                  width: '100%',
                  boxSizing: 'border-box' as const,
                }}
              >
                Muat Ulang dari Server
              </button>
            </div>
          </section>
        )}

        {tab === 'registrations' && (
          <section>
            <h2 style={{ color: '#333', marginBottom: '1.5rem', fontSize: '1.4rem' }}>
              Data Registrasi Tentor
            </h2>

            {/* Filter Tabs */}
            <div style={{
              display: 'flex',
              gap: '8px',
              marginBottom: '1.5rem',
              borderBottom: '1px solid #e0e0e0',
              paddingBottom: '4px'
            }}>
              <button
                onClick={() => setRegistrationFilter('baru')}
                style={{
                  padding: '10px 12px',
                  border: 'none',
                  background: 'none',
                  borderBottom: registrationFilter === 'baru' ? '3px solid #2563eb' : '3px solid transparent',
                  fontWeight: 700,
                  color: registrationFilter === 'baru' ? '#2563eb' : '#555',
                  cursor: 'pointer',
                  fontSize: '14px'
                }}
              >
                Baru
              </button>
              <button
                onClick={() => setRegistrationFilter('aktif')}
                style={{
                  padding: '10px 12px',
                  border: 'none',
                  background: 'none',
                  borderBottom: registrationFilter === 'aktif' ? '3px solid #2563eb' : '3px solid transparent',
                  fontWeight: 700,
                  color: registrationFilter === 'aktif' ? '#2563eb' : '#555',
                  cursor: 'pointer',
                  fontSize: '14px'
                }}
              >
                Aktif
              </button>
              <button
                onClick={() => setRegistrationFilter('tidak_aktif')}
                style={{
                  padding: '10px 12px',
                  border: 'none',
                  background: 'none',
                  borderBottom: registrationFilter === 'tidak_aktif' ? '3px solid #2563eb' : '3px solid transparent',
                  fontWeight: 700,
                  color: registrationFilter === 'tidak_aktif' ? '#2563eb' : '#555',
                  cursor: 'pointer',
                  fontSize: '14px'
                }}
              >
                Tidak Aktif
              </button>
            </div>

            {/* Header dengan statistik dan actions */}
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '1rem',
              marginBottom: '1.5rem',
              padding: '1rem',
              backgroundColor: '#f8f9fa',
              borderRadius: '8px',
              border: '1px solid #e9ecef'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <UserCheck size={24} color="#28a745" />
                  <div>
                    <h3 style={{ margin: 0, color: '#333', fontSize: '1.1rem' }}>
                      Total Registrasi: <strong>{registrations.length}</strong>
                    </h3>
                    <p style={{ margin: 0, color: '#6c757d', fontSize: '0.85rem' }}>
                      Data calon tentor yang telah mendaftar
                    </p>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  <button
                    onClick={exportToExcel}
                    disabled={registrations.length === 0}
                    style={{
                      padding: '10px 16px',
                      backgroundColor: registrations.length === 0 ? '#6c757d' : '#28a745',
                      color: '#fff',
                      border: 'none',
                      borderRadius: '6px',
                      cursor: registrations.length === 0 ? 'not-allowed' : 'pointer',
                      fontSize: '14px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      fontWeight: 600,
                      transition: 'all 0.2s'
                    }}
                  >
                    <Download size={16} />
                    Export Excel
                  </button>
                  <button
                    onClick={loadRegistrations}
                    style={{
                      padding: '10px 16px',
                      backgroundColor: '#007bff',
                      color: '#fff',
                      border: 'none',
                      borderRadius: '6px',
                      cursor: 'pointer',
                      fontSize: '14px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      fontWeight: 600
                    }}
                  >
                    ↻ Refresh Data
                  </button>
                </div>
              </div>

              {/* Quick Stats */}
              {registrations.length > 0 && (
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
                  gap: '0.75rem',
                  marginTop: '0.5rem'
                }}>
                  <div style={{
                    padding: '0.75rem',
                    backgroundColor: '#e7f3ff',
                    borderRadius: '6px',
                    border: '1px solid #b3d9ff'
                  }}>
                    <div style={{ fontSize: '0.8rem', color: '#0066cc', fontWeight: 600 }}>Bidang Terpopuler</div>
                    <div style={{ fontSize: '0.9rem', color: '#333', fontWeight: 600, marginTop: '0.25rem' }}>
                      {(() => {
                        const fields = registrations.map(reg => reg.field);
                        const fieldCounts = fields.reduce((acc, field) => {
                          acc[field] = (acc[field] || 0) + 1;
                          return acc;
                        }, {} as Record<string, number>);
                        const mostPopular = Object.entries(fieldCounts).sort((a, b) => b[1] - a[1])[0];
                        return mostPopular ? `${mostPopular[0]} (${mostPopular[1]})` : '-';
                      })()}
                    </div>
                  </div>

                  <div style={{
                    padding: '0.75rem',
                    backgroundColor: '#fff3cd',
                    borderRadius: '6px',
                    border: '1px solid #ffeaa7'
                  }}>
                    <div style={{ fontSize: '0.8rem', color: '#856404', fontWeight: 600 }}>Registrasi Hari Ini</div>
                    <div style={{ fontSize: '0.9rem', color: '#333', fontWeight: 600, marginTop: '0.25rem' }}>
                      {registrations.filter(reg => {
                        const regDate = new Date(reg.created_at);
                        const today = new Date();
                        return regDate.toDateString() === today.toDateString();
                      }).length} data
                    </div>
                  </div>
                </div>
              )}
            </div>

            {loadingRegistrations ? (
              <div style={{
                textAlign: 'center',
                padding: '3rem',
                backgroundColor: '#f8f9fa',
                borderRadius: '8px'
              }}>
                <div style={{
                  display: 'inline-block',
                  width: '40px',
                  height: '40px',
                  border: '3px solid #f3f3f3',
                  borderTop: '3px solid #007bff',
                  borderRadius: '50%',
                  animation: 'spin 1s linear infinite',
                  marginBottom: '1rem'
                }}></div>
                <p style={{ color: '#6c757d', margin: 0, fontSize: '0.95rem' }}>Memuat data registrasi...</p>
              </div>
            ) : registrations.length === 0 ? (
              <div style={{
                textAlign: 'center',
                padding: '3rem',
                backgroundColor: '#f8f9fa',
                borderRadius: '8px',
                border: '2px dashed #dee2e6'
              }}>
                <UserCheck size={64} color="#adb5bd" style={{ marginBottom: '1rem' }} />
                <h3 style={{ color: '#6c757d', margin: '0 0 0.5rem 0' }}>Belum Ada Data Registrasi</h3>
                <p style={{ color: '#868e96', margin: 0, fontSize: '0.9rem' }}>
                  Data registrasi dari calon tentor akan muncul di sini
                </p>
                <button
                  onClick={loadRegistrations}
                  style={{
                    marginTop: '1rem',
                    padding: '8px 16px',
                    backgroundColor: '#007bff',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontSize: '14px'
                  }}
                >
                  Coba Muat Ulang
                </button>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {/* Registration Cards */}
                {registrations
                  .filter((reg: any) => {
                    const isNew = (() => {
                      const regDate = new Date(reg.created_at);
                      const today = new Date();
                      const diffTime = Math.abs(today.getTime() - regDate.getTime());
                      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                      return diffDays <= 1;
                    })();

                    if (registrationFilter === 'baru') return isNew;
                    if (registrationFilter === 'aktif') return registrationStatuses[reg.id] === 'active';
                    if (registrationFilter === 'tidak_aktif') return registrationStatuses[reg.id] === 'inactive';
                    return true;
                  })
                  .sort((a: any, b: any) => {
                    // Sort by status: active first, then inactive, then new
                    const aStatus = registrationStatuses[a.id];
                    const bStatus = registrationStatuses[b.id];
                    const aIsNew = (() => {
                      const regDate = new Date(a.created_at);
                      const today = new Date();
                      const diffTime = Math.abs(today.getTime() - regDate.getTime());
                      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                      return diffDays <= 1;
                    })();
                    const bIsNew = (() => {
                      const regDate = new Date(b.created_at);
                      const today = new Date();
                      const diffTime = Math.abs(today.getTime() - regDate.getTime());
                      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                      return diffDays <= 1;
                    })();

                    if (aStatus === 'active' && bStatus !== 'active') return -1;
                    if (aStatus !== 'active' && bStatus === 'active') return 1;
                    if (aIsNew && !bIsNew) return -1;
                    if (!aIsNew && bIsNew) return 1;
                    return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
                  })
                  .map((reg: any, index: number) => {
                    const isNew = (() => {
                      const regDate = new Date(reg.created_at);
                      const today = new Date();
                      const diffTime = Math.abs(today.getTime() - regDate.getTime());
                      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                      return diffDays <= 1; // Dianggap baru jika ≤ 1 hari
                    })();

                    return (
                    <div
                      key={reg.id}
                      style={{
                        border: '1px solid #e0e0e0',
                        borderRadius: '10px',
                        padding: '1.25rem',
                        backgroundColor: '#fff',
                        boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
                        transition: 'all 0.2s ease',
                        position: 'relative',
                        overflow: 'hidden'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.boxShadow = '0 4px 8px rgba(0,0,0,0.1)';
                        e.currentTarget.style.transform = 'translateY(-2px)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.boxShadow = '0 2px 4px rgba(0,0,0,0.05)';
                        e.currentTarget.style.transform = 'translateY(0)';
                      }}
                    >
                      {/* Status Badge */}
                      {isNew && (
                        <div style={{
                          position: 'absolute',
                          top: '12px',
                          right: '12px',
                          backgroundColor: '#28a745',
                          color: '#fff',
                          padding: '4px 8px',
                          borderRadius: '4px',
                          fontSize: '0.7rem',
                          fontWeight: 'bold',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px'
                        }}>
                          <div style={{
                            width: '6px',
                            height: '6px',
                            backgroundColor: '#fff',
                            borderRadius: '50%',
                            animation: 'pulse 1.5s infinite'
                          }}></div>
                          BARU
                        </div>
                      )}

                      {/* Header dengan info utama */}
                      <div style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'flex-start',
                        marginBottom: '1rem',
                        paddingRight: isNew ? '60px' : '0'
                      }}>
                        <div style={{ flex: 1 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
                            <div style={{
                              width: '40px',
                              height: '40px',
                              backgroundColor: '#007bff',
                              borderRadius: '50%',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              color: '#fff',
                              fontWeight: 'bold',
                              fontSize: '1rem'
                            }}>
                              {reg.name.charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <h3 style={{
                                margin: '0 0 0.25rem 0',
                                color: '#333',
                                fontSize: '1.2rem',
                                fontWeight: 600
                              }}>
                                {reg.name}
                              </h3>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                                <a
                                  href={`https://wa.me/${reg.whatsapp.replace(/^0/, "62")}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '4px',
                                    color: '#0d6efd',
                                    fontSize: '0.85rem',
                                    textDecoration: 'none'
                                  }}
                                >
                                  📱 {reg.whatsapp}
                                </a>

                                <span style={{ color: '#dee2e6' }}>•</span>

                                <span
                                  style={{
                                    color: '#666',
                                    fontSize: '0.85rem'
                                  }}
                                >
                                  🕒 {new Date(reg.created_at).toLocaleString('id-ID', {
                                    day: '2-digit',
                                    month: '2-digit',
                                    year: 'numeric',
                                    hour: '2-digit',
                                    minute: '2-digit'
                                  })}
                                </span>
                              </div>

                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Grid informasi detail */}
                      <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                        gap: '1rem',
                        marginBottom: '1rem'
                      }}>
                        <div>
                          <div style={{
                            fontSize: '0.8rem',
                            color: '#6c757d',
                            fontWeight: 600,
                            marginBottom: '0.25rem',
                            textTransform: 'uppercase',
                            letterSpacing: '0.5px'
                          }}>
                            📍 Domisili
                          </div>
                          <div style={{ color: '#333', fontSize: '0.9rem', lineHeight: '1.4' }}>
                            {reg.province && reg.city && reg.district ? (
                              <>
                                <div><strong>Provinsi:</strong> {reg.province}</div>
                                <div><strong>Kota/Kab:</strong> {reg.city}</div>
                                <div><strong>Kecamatan:</strong> {reg.district}</div>
                              </>
                            ) : (
                              <span style={{ color: '#6c757d', fontStyle: 'italic' }}>Tidak diisi</span>
                            )}
                          </div>
                        </div>

                        <div>
                          <div style={{
                            fontSize: '0.8rem',
                            color: '#6c757d',
                            fontWeight: 600,
                            marginBottom: '0.25rem',
                            textTransform: 'uppercase',
                            letterSpacing: '0.5px'
                          }}>
                            📚 Bidang & Jenjang
                          </div>
                          <div style={{ color: '#333', fontSize: '0.9rem', lineHeight: '1.4' }}>
                            <div style={{ marginBottom: '0.25rem' }}>
                              <strong>Bidang:</strong> {reg.field}
                            </div>
                            <div>
                              <strong>Jenjang:</strong> {(() => {
                                try {
                                  const levels = JSON.parse(reg.levels);
                                  return levels.join(', ');
                                } catch {
                                  return reg.levels;
                                }
                              })()}
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Pengalaman */}
                      <div>
                        <div style={{
                          fontSize: '0.8rem',
                          color: '#6c757d',
                          fontWeight: 600,
                          marginBottom: '0.5rem',
                          textTransform: 'uppercase',
                          letterSpacing: '0.5px'
                        }}>
                          💼 Pengalaman Mengajar
                        </div>
                        <div style={{
                          color: '#333',
                          fontSize: '0.9rem',
                          lineHeight: '1.5',
                          whiteSpace: 'pre-wrap',
                          padding: '0.75rem',
                          backgroundColor: '#f8f9fa',
                          borderRadius: '6px',
                          border: '1px solid #e9ecef'
                        }}>
                          {reg.experience || <span style={{ color: '#6c757d', fontStyle: 'italic' }}>Tidak diisi</span>}
                        </div>
                      </div>

                      {/* Status Toggle */}
                      <div style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginTop: '1rem',
                        paddingTop: '0.75rem',
                        borderTop: '1px solid #e9ecef'
                      }}>
                        <span style={{
                          fontSize: '0.75rem',
                          color: '#868e96',
                          fontFamily: 'monospace'
                        }}>
                          ID: {reg.id}
                        </span>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <span style={{ fontSize: '0.75rem', color: '#868e96' }}>
                            Status:
                          </span>
                          <button
                            onClick={() => {
                              setRegistrationStatuses(prev => ({
                                ...prev,
                                [reg.id]: prev[reg.id] === 'active' ? 'inactive' : 'active'
                              }));
                            }}
                            style={{
                              padding: '4px 8px',
                              backgroundColor: registrationStatuses[reg.id] === 'active' ? '#28a745' : '#dc3545',
                              color: '#fff',
                              border: 'none',
                              borderRadius: '4px',
                              cursor: 'pointer',
                              fontSize: '0.7rem',
                              fontWeight: 'bold'
                            }}
                          >
                            {registrationStatuses[reg.id] === 'active' ? 'Aktif' : 'Tidak Aktif'}
                          </button>
                        </div>
                        <span style={{
                          fontSize: '0.75rem',
                          color: '#868e96'
                        }}>
                          #{index + 1}
                        </span>
                      </div>
                      </div>
                    );
                  })}
              </div>
            )}

            {/* CSS Animations */}
            <style>
              {`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
      `}
            </style>
          </section>
        )}

      </div>
    </div>
  );
};

export default AdminDashboard;