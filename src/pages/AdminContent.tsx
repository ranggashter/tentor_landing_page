import React, { useState } from 'react';
import { useContent } from '../content/ContentContext';
import { updateContent } from '../content/content';

const AdminContent: React.FC = () => {
  const { content, refresh } = useContent();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [hero, setHero] = useState(() => ({
    title: content.hero?.title || '',
    subtitle: content.hero?.subtitle || '',
    ctaText: content.hero?.ctaText || '',
    imageUrl: content.hero?.imageUrl || '',
    brandName: content.hero?.brandName || '',
    highlightCountText: content.hero?.highlightCountText || '',
  }));

  const [registration, setRegistration] = useState(() => ({
    title: content.registration?.title || '',
    description: content.registration?.description || '',
  }));

  const [footer, setFooter] = useState(() => ({
    text: content.footer?.text || '',
  }));

  const [benefits, setBenefits] = useState(() => content.benefits || []);
  const [teachingFields, setTeachingFields] = useState(() => content.teachingFields || []);
  const [studentLevels, setStudentLevels] = useState(() => content.studentLevels || []);
  const [steps, setSteps] = useState(() => content.howToJoin?.steps || []);
  const [testimonials, setTestimonials] = useState(() => content.testimonials || []);

  const onSave = async () => {
    setSaving(true);
    setError(null);
    try {
      await updateContent({ hero, registration, footer, benefits, teachingFields, studentLevels, howToJoin: { steps }, testimonials });
      await refresh();
    } catch (e: any) {
      setError(e?.message || 'Gagal menyimpan');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ maxWidth: 900, margin: '2rem auto' }}>
      <h1>Kelola Konten</h1>

      <section style={{ marginTop: 24, opacity: 0.6 }}>
        <h2>Hero (pindah ke Dashboard)</h2>
        <p>Pengaturan Hero sekarang dipindah ke Dashboard Admin. Silakan gunakan halaman Dashboard untuk mengubah Hero.</p>
      </section>

      <section style={{ marginTop: 24 }}>
        <h2>Registration</h2>
        <div>
          <label>Title</label>
          <input value={registration.title} onChange={e => setRegistration({ ...registration, title: e.target.value })} />
        </div>
        <div>
          <label>Description</label>
          <textarea value={registration.description} onChange={e => setRegistration({ ...registration, description: e.target.value })} />
        </div>
      </section>

      <section style={{ marginTop: 24 }}>
        <h2>Footer</h2>
        <div>
          <label>Text</label>
          <input value={footer.text} onChange={e => setFooter({ ...footer, text: e.target.value })} />
        </div>
      </section>

      <section style={{ marginTop: 24 }}>
        <h2>Benefits</h2>
        {(benefits as any[]).map((b, i) => (
          <div key={i} style={{ display: 'grid', gridTemplateColumns: '1fr 2fr auto', gap: 8, marginBottom: 8 }}>
            <input placeholder="Title" value={b.title || ''} onChange={e => {
              const copy = [...(benefits as any[])];
              copy[i] = { ...copy[i], title: e.target.value };
              setBenefits(copy);
            }} />
            <input placeholder="Description" value={b.description || ''} onChange={e => {
              const copy = [...(benefits as any[])];
              copy[i] = { ...copy[i], description: e.target.value };
              setBenefits(copy);
            }} />
            <button onClick={() => setBenefits((prev: any[]) => prev.filter((_, idx) => idx !== i))}>Hapus</button>
          </div>
        ))}
        <button onClick={() => setBenefits((prev: any[]) => [...prev, { title: '', description: '' }])}>Tambah Benefit</button>
      </section>

      <section style={{ marginTop: 24 }}>
        <h2>Teaching Fields</h2>
        {(teachingFields as any[]).map((t: string, i: number) => (
          <div key={i} style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 8, marginBottom: 8 }}>
            <input placeholder="Field title" value={t || ''} onChange={e => {
              const copy = [...(teachingFields as any[])];
              copy[i] = e.target.value;
              setTeachingFields(copy);
            }} />
            <button onClick={() => setTeachingFields((prev: any[]) => prev.filter((_, idx) => idx !== i))}>Hapus</button>
          </div>
        ))}
        <button onClick={() => setTeachingFields((prev: any[]) => [...prev, ''])}>Tambah Field</button>
      </section>

      <section style={{ marginTop: 24 }}>
        <h2>Student Levels</h2>
        {(studentLevels as any[]).map((t: string, i: number) => (
          <div key={i} style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 8, marginBottom: 8 }}>
            <input placeholder="Level title" value={t || ''} onChange={e => {
              const copy = [...(studentLevels as any[])];
              copy[i] = e.target.value;
              setStudentLevels(copy);
            }} />
            <button onClick={() => setStudentLevels((prev: any[]) => prev.filter((_, idx) => idx !== i))}>Hapus</button>
          </div>
        ))}
        <button onClick={() => setStudentLevels((prev: any[]) => [...prev, ''])}>Tambah Level</button>
      </section>

      <section style={{ marginTop: 24 }}>
        <h2>How To Join - Steps</h2>
        {(steps as any[]).map((s, i) => (
          <div key={i} style={{ display: 'grid', gridTemplateColumns: '1fr 2fr auto', gap: 8, marginBottom: 8 }}>
            <input placeholder="Title" value={s.title || ''} onChange={e => {
              const copy = [...(steps as any[])];
              copy[i] = { ...copy[i], title: e.target.value };
              setSteps(copy);
            }} />
            <input placeholder="Description" value={s.description || ''} onChange={e => {
              const copy = [...(steps as any[])];
              copy[i] = { ...copy[i], description: e.target.value };
              setSteps(copy);
            }} />
            <button onClick={() => setSteps((prev: any[]) => prev.filter((_, idx) => idx !== i))}>Hapus</button>
          </div>
        ))}
        <button onClick={() => setSteps((prev: any[]) => [...prev, { title: '', description: '' }])}>Tambah Step</button>
      </section>

      <section style={{ marginTop: 24 }}>
        <h2>Testimonials</h2>
        {(testimonials as any[]).map((t, i) => (
          <div key={i} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 2fr auto', gap: 8, marginBottom: 8 }}>
            <input placeholder="Name" value={t.name || ''} onChange={e => {
              const copy = [...(testimonials as any[])];
              copy[i] = { ...copy[i], name: e.target.value };
              setTestimonials(copy);
            }} />
            <input placeholder="Role" value={t.role || ''} onChange={e => {
              const copy = [...(testimonials as any[])];
              copy[i] = { ...copy[i], role: e.target.value };
              setTestimonials(copy);
            }} />
            <input placeholder="Text" value={t.text || ''} onChange={e => {
              const copy = [...(testimonials as any[])];
              copy[i] = { ...copy[i], text: e.target.value };
              setTestimonials(copy);
            }} />
            <button onClick={() => setTestimonials((prev: any[]) => prev.filter((_, idx) => idx !== i))}>Hapus</button>
          </div>
        ))}
        <button onClick={() => setTestimonials((prev: any[]) => [...prev, { name: '', role: '', text: '' }])}>Tambah Testimonial</button>
      </section>

      {error && <div style={{ color: 'red', marginTop: 12 }}>{error}</div>}
      <button onClick={onSave} disabled={saving} style={{ marginTop: 16 }}>{saving ? 'Menyimpan...' : 'Simpan Semua'}</button>
    </div>
  );
};

export default AdminContent;
