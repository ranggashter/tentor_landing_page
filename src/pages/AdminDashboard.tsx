import React, { useEffect, useState, useMemo } from 'react';
import { useAuth } from '../auth/AuthContext';
import { useContent } from '../content/ContentContext';
import { useSearchParams } from 'react-router-dom';
import { Clock, DollarSign, Users, HeartHandshake,   RotateCcw , Headphones, BookOpen, Dumbbell, Music, Calculator, PenTool, FileText, Languages, Upload, X, CheckCircle, XCircle } from 'lucide-react';
import { updateContent } from '../content/content';






const AdminDashboard: React.FC = () => {
  const { user, logout } = useAuth();
  const { content, refresh } = useContent();
  const [searchParams] = useSearchParams();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [tab, setTab] = useState<'dataRegistration' | 'hero' | 'benefits' | 'teachingFields' | 'testimonials' | 'footer'>(
    (searchParams.get('tab') as any) || 'dataRegistration'
  );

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

  // State untuk edit registration
  const [editingRegistration, setEditingRegistration] = useState<number | null>(null);
  const [editForm, setEditForm] = useState<any>({});
  const [editCvFile, setEditCvFile] = useState<File | null>(null);
  const [showEditModal, setShowEditModal] = useState(false);

  // State untuk data registration
  const [registrations, setRegistrations] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('baru');
  const [updatingStatus, setUpdatingStatus] = useState<number | null>(null);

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

  // Load registrations on component mount
  useEffect(() => {
    loadRegistrations();
  }, []);

  // Filtered registrations
  const filteredRegistrations = useMemo(() => {
    return registrations.filter((reg) => {
      const matchesSearch =
        reg.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        reg.whatsapp.includes(searchTerm) ||
        reg.field.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (reg.province && reg.province.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (reg.city && reg.city.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (reg.district && reg.district.toLowerCase().includes(searchTerm.toLowerCase()));

      const matchesStatus = !statusFilter || reg.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [registrations, searchTerm, statusFilter]);







  // Start editing registration
  const startEdit = (reg: any) => {
    setEditingRegistration(reg.id);
    setEditForm({
      name: reg.name,
      whatsapp: reg.whatsapp,
      province: reg.province || '',
      city: reg.city || '',
      district: reg.district || '',
      field: reg.field,
      levels: JSON.parse(reg.levels || '[]'),
      experience: reg.experience || '',
    });
    setShowEditModal(true);
  };

  // Cancel editing
  const cancelEdit = () => {
    setEditingRegistration(null);
    setEditForm({});
    setEditCvFile(null);
    setShowEditModal(false);
  };

  // Save edited registration
  const saveEdit = async () => {
    if (!editingRegistration) return;

    try {
      const formDataToSend = new FormData();

      // Append form fields
      Object.entries(editForm).forEach(([key, value]) => {
        if (value !== null && value !== undefined) {
          formDataToSend.append(key, String(value));
        }
      });

      // Append CV file if selected
      if (editCvFile) {
        formDataToSend.append('cv', editCvFile);
      }

      console.log('Sending edit data:', editForm, 'CV file:', editCvFile?.name);
      const response = await fetch(`http://localhost:4000/api/registrations/${editingRegistration}`, {
        method: 'PUT',
        credentials: 'include',
        body: formDataToSend,
      });

      if (response.ok) {
        setSuccess('Data registrasi berhasil diperbarui');
        setEditingRegistration(null);
        setEditForm({});
        setEditCvFile(null);
        setShowEditModal(false);
        loadRegistrations();
      } else {
        const errorData = await response.json();
        console.log('Server error:', errorData);
        setError(errorData.error || 'Gagal memperbarui data registrasi');
      }
    } catch (error) {
      console.error('Network error:', error);
      setError('Terjadi kesalahan saat memperbarui data registrasi');
    }
  };

  // Load registrations data
  const loadRegistrations = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('http://localhost:4000/api/registrations', {
        credentials: 'include',
      });
      if (response.ok) {
        const data = await response.json();
        setRegistrations(data);
      } else {
        setError('Gagal memuat data registrasi');
      }
    } catch (error) {
      setError('Terjadi kesalahan saat memuat data registrasi');
    } finally {
      setLoading(false);
    }
  };

  // Update registration status
  const updateStatus = async (id: number, status: string) => {
    setUpdatingStatus(id);
    setError(null);
    try {
      const response = await fetch(`http://localhost:4000/api/registrations/${id}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ status }),
      });
      if (response.ok) {
        setSuccess('Status berhasil diperbarui');
        loadRegistrations();
      } else {
        const errorData = await response.json();
        setError(errorData.error || 'Gagal memperbarui status');
      }
    } catch (error) {
      setError('Terjadi kesalahan saat memperbarui status');
    } finally {
      setUpdatingStatus(null);
    }
  };

  // Delete registration
  const deleteRegistration = async (id: number) => {
    if (!confirm('Apakah Anda yakin ingin menghapus data registrasi ini?')) {
      return;
    }

    setError(null);
    try {
      const response = await fetch(`http://localhost:4000/api/registrations/${id}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      if (response.ok) {
        setSuccess('Data registrasi berhasil dihapus');
        loadRegistrations();
      } else {
        const errorData = await response.json();
        setError(errorData.error || 'Gagal menghapus data registrasi');
      }
    } catch (error) {
      setError('Terjadi kesalahan saat menghapus data registrasi');
    }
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
            onClick={() => setTab('dataRegistration')}
            style={tabButtonStyle(tab === 'dataRegistration')}
          >
            Data Registration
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
                Muat Ulang dari Servera
              </button>
            </div>
          </section>
        )}

{tab === 'dataRegistration' && (
  <section>
    <h2 style={{ 
      color: '#1a1a1a', 
      marginBottom: '2rem', 
      fontSize: '1.75rem',
      fontWeight: 700,
      letterSpacing: '-0.5px'
    }}>
      Data Registrasi
    </h2>

    <div style={{ 
      display: 'flex', 
      flexDirection: 'column', 
      gap: '1.5rem',
      backgroundColor: '#fff',
      padding: '1.5rem',
      borderRadius: '12px',
      boxShadow: '0 2px 8px rgba(0,0,0,0.08)'
    }}>
      {/* Search and Filter Bar */}
      <div style={{ 
        display: 'flex', 
        gap: '1rem', 
        alignItems: 'center', 
        flexWrap: 'wrap' 
      }}>
        <div style={{ 
          flex: '1 1 300px',
          minWidth: '250px'
        }}>
          <input
            type="text"
            placeholder="Cari nama, WhatsApp, bidang, atau lokasi..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              width: '100%',
              padding: '12px 16px',
              borderRadius: '10px',
              border: '2px solid #E5E7EB',
              outline: 'none',
              fontSize: '14px',
              fontWeight: 500,
              transition: 'all 0.2s ease',
              backgroundColor: '#F9FAFB'
            }}
            onFocus={(e) => {
              e.target.style.borderColor = '#3B82F6';
              e.target.style.backgroundColor = '#fff';
            }}
            onBlur={(e) => {
              e.target.style.borderColor = '#E5E7EB';
              e.target.style.backgroundColor = '#F9FAFB';
            }}
          />
        </div>

        {/* Status Filter Tabs */}
        <div style={{ 
          display: 'flex', 
          gap: '8px',
          backgroundColor: '#F3F4F6',
          padding: '4px',
          borderRadius: '10px'
        }}>
          <button
            onClick={() => setStatusFilter('baru')}
            style={{
              padding: '10px 20px',
              backgroundColor: statusFilter === 'baru' ? '#fff' : 'transparent',
              color: statusFilter === 'baru' ? '#B8860B' : '#6B7280',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontWeight: 700,
              fontSize: '14px',
              transition: 'all 0.2s ease',
              boxShadow: statusFilter === 'baru' ? '0 2px 4px rgba(0,0,0,0.1)' : 'none'
            }}
          >
            Baru
          </button>
          <button
            onClick={() => setStatusFilter('aktif')}
            style={{
              padding: '10px 20px',
              backgroundColor: statusFilter === 'aktif' ? '#fff' : 'transparent',
              color: statusFilter === 'aktif' ? '#2E7D32' : '#6B7280',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontWeight: 700,
              fontSize: '14px',
              transition: 'all 0.2s ease',
              boxShadow: statusFilter === 'aktif' ? '0 2px 4px rgba(0,0,0,0.1)' : 'none'
            }}
          >
            Aktif
          </button>
          <button
            onClick={() => setStatusFilter('tidak aktif')}
            style={{
              padding: '10px 20px',
              backgroundColor: statusFilter === 'tidak aktif' ? '#fff' : 'transparent',
              color: statusFilter === 'tidak aktif' ? '#C62828' : '#6B7280',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontWeight: 700,
              fontSize: '14px',
              transition: 'all 0.2s ease',
              boxShadow: statusFilter === 'tidak aktif' ? '0 2px 4px rgba(0,0,0,0.1)' : 'none'
            }}
          >
            Tidak Aktif
          </button>
        </div>

        <button
          onClick={loadRegistrations}
          disabled={loading}
          style={{
            padding: '12px 24px',
            backgroundColor: '#3B82F6',
            color: '#fff',
            border: 'none',
            borderRadius: '10px',
            cursor: loading ? 'not-allowed' : 'pointer',
            fontWeight: 700,
            fontSize: '14px',
            transition: 'all 0.2s ease',
            boxShadow: '0 2px 6px rgba(59, 130, 246, 0.3)',
          }}
          onMouseEnter={(e) => !loading && (e.currentTarget.style.backgroundColor = '#2563EB')}
          onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#3B82F6')}
        >
          {loading ? 'Memuat...' : 'Refresh'}
        </button>
      </div>

      {/* Error Message */}
      {error && (
        <div
          style={{
            color: '#C62828',
            fontSize: 14,
            fontWeight: 600,
            padding: '14px 16px',
            backgroundColor: '#FFEBEE',
            border: '2px solid #F44336',
            borderRadius: '10px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <span>{error}</span>
          <button
            onClick={() => setError(null)}
            style={{
              background: 'none',
              border: 'none',
              color: '#C62828',
              cursor: 'pointer',
              fontSize: '20px',
              fontWeight: 'bold',
              padding: '0 4px',
              transition: 'transform 0.2s'
            }}
            onMouseEnter={(e) => (e.currentTarget.style.transform = 'scale(1.2)')}
            onMouseLeave={(e) => (e.currentTarget.style.transform = 'scale(1)')}
          >
            ×
          </button>
        </div>
      )}

      {/* Loading State */}
      {loading ? (
        <div style={{ 
          textAlign: 'center', 
          padding: '4rem', 
          color: '#6B7280',
          fontSize: '16px',
          fontWeight: 600
        }}>
          Memuat data...
        </div>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))',
            gap: '1.25rem',
          }}
        >
          {filteredRegistrations.map((reg) => {
            const getStatusConfig = (status) => {
              const configs = {
                'baru': {
                  bgColor: '#FFF9E6',
                  borderColor: '#FFD93D',
                  textColor: '#B8860B',
                  label: 'Baru'
                },
                'aktif': {
                  bgColor: '#E8F5E9',
                  borderColor: '#4CAF50',
                  textColor: '#2E7D32',
                  label: 'Aktif'
                },
                'tidak aktif': {
                  bgColor: '#FFEBEE',
                  borderColor: '#F44336',
                  textColor: '#C62828',
                  label: 'Tidak Aktif'
                }
              };
              return configs[status];
            };

            const statusConfig = getStatusConfig(reg.status);

            return (
              <div
                key={reg.id}
                style={{
                  border: '2px solid #E5E7EB',
                  borderRadius: '12px',
                  padding: '1.25rem',
                  backgroundColor: '#fff',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
                  transition: 'all 0.3s ease',
                  cursor: 'default',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.boxShadow = '0 8px 16px rgba(0,0,0,0.12)';
                  e.currentTarget.style.transform = 'translateY(-4px)';
                  e.currentTarget.style.borderColor = statusConfig.borderColor;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.08)';
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.borderColor = '#E5E7EB';
                }}
              >
                {/* Header with Name and Status */}
                <div style={{ 
                  display: 'flex',
                  justifyContent: 'space-between', 
                  alignItems: 'flex-start', 
                  marginBottom: '1rem',
                  gap: '1rem'
                }}>
                  <div style={{ flex: 1 }}>
                    <h3 style={{ 
                      margin: 0, 
                      color: '#1a1a1a', 
                      fontSize: '1.15rem',
                      fontWeight: 700,
                      marginBottom: '0.5rem'
                    }}>
                      {reg.name}
                    </h3>
<p style={{
  margin: 0,
  color: '#6B7280',
  fontSize: '0.9rem',
  fontWeight: 500
}}>
  <span style={{ fontWeight: 600 }}>Nomor HP:</span>{' '}
  <a 
    href={`https://wa.me/${reg.whatsapp.replace('+', '')}`}
    target="_blank"
    rel="noopener noreferrer"
    style={{
      color: '#6B7280',
      textDecoration: 'none',
      cursor: 'pointer'
    }}
    onMouseEnter={(e) => e.target.style.textDecoration = 'underline'}
    onMouseLeave={(e) => e.target.style.textDecoration = 'none'}
  >
    {reg.whatsapp}
  </a>
</p>
                  </div>
                  <div
                    style={{
                      padding: '6px 12px',
                      borderRadius: '20px',
                      fontSize: '13px',
                      fontWeight: 700,
                      border: `2px solid ${statusConfig.borderColor}`,
                      backgroundColor: statusConfig.bgColor,
                      color: statusConfig.textColor,
                      whiteSpace: 'nowrap'
                    }}
                  >
                    {statusConfig.label}
                  </div>
                </div>
                {/* Info Grid */}
                <div style={{ 
                  display: 'grid', 
                  gap: '0.75rem', 
                  fontSize: '14px',
                  padding: '1rem',
                  backgroundColor: '#F9FAFB',
                  borderRadius: '8px',
                  marginBottom: '1rem'
                }}>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <span style={{ color: '#6B7280', minWidth: '100px', fontWeight: 600 }}>Bidang:</span>
                    <span style={{ color: '#1a1a1a', fontWeight: 600 }}>{reg.field}</span>
                  </div>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <span style={{ color: '#6B7280', minWidth: '100px', fontWeight: 600 }}>Pengalaman:</span>
                    <span style={{ color: '#1a1a1a', fontWeight: 600 }}>{reg.experience}</span>
                  </div>
                  {(reg.province || reg.city || reg.district) && (
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <span style={{ color: '#6B7280', minWidth: '100px', fontWeight: 600 }}>Domisili:</span>
                      <span style={{ color: '#1a1a1a', fontWeight: 600 }}>
                        {[reg.province, reg.city, reg.district].filter(Boolean).join(', ')}
                      </span>
                    </div>
                  )}
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <span style={{ color: '#6B7280', minWidth: '100px', fontWeight: 600 }}>Jenjang:</span>
                    <span style={{ color: '#1a1a1a', fontWeight: 600 }}>
                      {JSON.parse(reg.levels || '[]').join(', ')}
                    </span>
                  </div>
                  {reg.cv_path && (
                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                      <span style={{ color: '#6B7280', minWidth: '100px', fontWeight: 600 }}>CV:</span>
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <a
                          href={`http://localhost:4000${reg.cv_path}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{
                            color: '#2563EB',
                            fontWeight: 600,
                            textDecoration: 'none',
                            cursor: 'pointer',
                            fontSize: '13px'
                          }}
                          onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.textDecoration = 'underline')}
                          onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.textDecoration = 'none')}
                        >
                          Lihat CV
                        </a>
                        <span style={{ color: '#9CA3AF' }}>|</span>
                        <a
                          href={`http://localhost:4000${reg.cv_path}`}
                          download
                          style={{
                            color: '#059669',
                            fontWeight: 600,
                            textDecoration: 'none',
                            cursor: 'pointer',
                            fontSize: '13px'
                          }}
                          onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.textDecoration = 'underline')}
                          onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.textDecoration = 'none')}
                        >
                          Download CV
                        </a>
                      </div>
                    </div>
                  )}
                </div>

                {/* Date */}
                <div style={{
                  fontSize: '12px',
                  color: '#9CA3AF',
                  marginBottom: '1rem',
                  fontWeight: 500
                }}>
                  {new Date(reg.created_at).toLocaleDateString('id-ID', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </div>

                {/* Edit and Delete Buttons */}
                <div style={{
                  display: 'flex',
                  gap: '0.5rem',
                  marginBottom: '1rem'
                }}>
                  <button
                    onClick={() => startEdit(reg)}
                    style={{
                      flex: 1,
                      padding: '10px 12px',
                      backgroundColor: '#2563EB',
                      color: '#fff',
                      border: 'none',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      fontSize: '14px',
                      fontWeight: 700,
                      transition: 'all 0.2s ease',
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#1D4ED8')}
                    onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#2563EB')}
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => deleteRegistration(reg.id)}
                    style={{
                      flex: 1,
                      padding: '10px 12px',
                      backgroundColor: '#DC2626',
                      color: '#fff',
                      border: 'none',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      fontSize: '14px',
                      fontWeight: 700,
                      transition: 'all 0.2s ease',
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#B91C1C')}
                    onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#DC2626')}
                  >
                    Delete
                  </button>
                </div>

                {/* Status Update Buttons */}
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(80px, 1fr))',
                  gap: '0.5rem'
                }}>
                  {(reg.status === 'baru' ? ['baru', 'aktif', 'tidak aktif'] : ['aktif', 'tidak aktif']).map((status) => {
                    const config = getStatusConfig(status as keyof typeof getStatusConfig);
                    const isActive = reg.status === status;
                    const isDisabled = updatingStatus === reg.id || isActive;

                    return (
                      <button
                        key={status}
                        onClick={() => updateStatus(reg.id, status)}
                        disabled={isDisabled}
                        style={{
                          padding: '8px 12px',
                          backgroundColor: isActive ? config.borderColor : '#fff',
                          color: isActive ? '#fff' : config.textColor,
                          border: `2px solid ${config.borderColor}`,
                          borderRadius: '8px',
                          cursor: isDisabled ? 'not-allowed' : 'pointer',
                          fontSize: '13px',
                          fontWeight: 700,
                          opacity: isDisabled && !isActive ? 0.5 : 1,
                          transition: 'all 0.2s ease',
                        }}
                        onMouseEnter={(e) => !isDisabled && ((e.currentTarget as HTMLElement).style.transform = 'translateY(-2px)')}
                        onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.transform = 'translateY(0)')}
                      >
                        {updatingStatus === reg.id ? '...' : config.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Empty State */}
      {!loading && filteredRegistrations.length === 0 && (
        <div style={{ 
          textAlign: 'center', 
          padding: '4rem',
          color: '#6B7280',
          fontSize: '16px',
          fontWeight: 600
        }}>
          Tidak ada data registrasi yang ditemukan.
        </div>
      )}
    </div>
  </section>
        )}

        {/* Edit Modal */}
        {showEditModal && editingRegistration && (
          <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
          }}>
            <div style={{
              backgroundColor: '#fff',
              padding: '2rem',
              borderRadius: '12px',
              maxWidth: '500px',
              width: '90%',
              maxHeight: '90vh',
              overflowY: 'auto',
            }}>
              <h3 style={{ marginTop: 0, color: '#1a1a1a' }}>Edit Registrasi</h3>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: 6, fontSize: 14, color: '#555', fontWeight: 600 }}>Nama</label>
                  <input
                    type="text"
                    value={editForm.name || ''}
                    onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                    style={inputStyle}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', marginBottom: 6, fontSize: 14, color: '#555', fontWeight: 600 }}>WhatsApp</label>
                  <input
                    type="text"
                    value={editForm.whatsapp || ''}
                    onChange={(e) => setEditForm({ ...editForm, whatsapp: e.target.value })}
                    style={inputStyle}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', marginBottom: 6, fontSize: 14, color: '#555', fontWeight: 600 }}>Provinsi</label>
                  <input
                    type="text"
                    value={editForm.province || ''}
                    onChange={(e) => setEditForm({ ...editForm, province: e.target.value })}
                    style={inputStyle}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', marginBottom: 6, fontSize: 14, color: '#555', fontWeight: 600 }}>Kota</label>
                  <input
                    type="text"
                    value={editForm.city || ''}
                    onChange={(e) => setEditForm({ ...editForm, city: e.target.value })}
                    style={inputStyle}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', marginBottom: 6, fontSize: 14, color: '#555', fontWeight: 600 }}>Kecamatan</label>
                  <input
                    type="text"
                    value={editForm.district || ''}
                    onChange={(e) => setEditForm({ ...editForm, district: e.target.value })}
                    style={inputStyle}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', marginBottom: 6, fontSize: 14, color: '#555', fontWeight: 600 }}>Bidang</label>
                  <input
                    type="text"
                    value={editForm.field || ''}
                    onChange={(e) => setEditForm({ ...editForm, field: e.target.value })}
                    style={inputStyle}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', marginBottom: 6, fontSize: 14, color: '#555', fontWeight: 600 }}>Jenjang</label>
                  <input
                    type="text"
                    value={Array.isArray(editForm.levels) ? editForm.levels.join(', ') : editForm.levels || ''}
                    onChange={(e) => setEditForm({ ...editForm, levels: e.target.value.split(', ').map((l: string) => l.trim()).filter(l => l) })}
                    style={inputStyle}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', marginBottom: 6, fontSize: 14, color: '#555', fontWeight: 600 }}>Pengalaman</label>
                  <input
                    type="text"
                    value={editForm.experience || ''}
                    onChange={(e) => setEditForm({ ...editForm, experience: e.target.value })}
                    style={inputStyle}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
                <button
                  onClick={saveEdit}
                  disabled={saving}
                  style={saving ? disabledButtonStyle : buttonStyle}
                >
                  {saving ? 'Menyimpan...' : 'Simpan'}
                </button>
                <button
                  onClick={cancelEdit}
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
                  Batal
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;