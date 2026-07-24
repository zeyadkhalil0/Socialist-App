import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { Camera, BadgeCheck } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useProfile } from '../../hooks/useProfile';
import { Button } from '../../components/ui/Button';
import { Input, Textarea } from '../../components/ui/Input';
import { getInitials } from '../../lib/utils';
import toast from 'react-hot-toast';

const schema = z.object({
  name: z.string().min(1, 'Name required'),
  username: z.string().min(1, 'Username required'),
  bio: z.string().max(200, 'Max 200 chars'),
  verified: z.boolean(),
});

type FormData = z.infer<typeof schema>;

export function ProfileSettings() {
  const { profile, updateProfile, uploadAvatar, loading } = useProfile();
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    values: {
      name: profile.name,
      username: profile.username,
      bio: profile.bio,
      verified: profile.verified,
    },
  });

  const onSubmit = async (data: FormData) => {
    setSaving(true);
    const { error } = await updateProfile(data);
    if (error) toast.error('Failed to save');
    else toast.success('Profile saved!');
    setSaving(false);
  };

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const { url, error } = await uploadAvatar(file);
    if (error || !url) { toast.error('Upload failed'); }
    else {
      await updateProfile({ avatar_url: url });
      toast.success('Avatar updated!');
    }
    setUploading(false);
  };

  if (loading) return <div className="animate-pulse">Loading…</div>;

  return (
    <div className="max-w-xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[var(--color-text)]">Profile Settings</h1>
        <p className="text-sm text-[var(--color-text)] opacity-50 mt-0.5">Customize your public profile</p>
      </div>

      {/* Avatar */}
      <motion.div
        className="bg-white/60 dark:bg-white/5 backdrop-blur-sm rounded-2xl border border-black/10 dark:border-white/10 p-6 mb-6"
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
      >
        <h2 className="text-sm font-semibold text-[var(--color-text)] mb-4">Profile Picture</h2>
        <div className="flex items-center gap-5">
          <div className="relative">
            <div className="w-20 h-20 rounded-2xl overflow-hidden ring-2 ring-[var(--color-primary)]/30">
              {profile.avatar_url ? (
                <img src={profile.avatar_url} alt="Avatar" className="w-full h-full object-cover" />
              ) : (
                <div
                  className="w-full h-full flex items-center justify-center text-2xl font-bold text-white"
                  style={{ background: 'linear-gradient(135deg, var(--color-primary), var(--color-accent))' }}
                >
                  {getInitials(profile.name)}
                </div>
              )}
            </div>
            <button
              onClick={() => fileRef.current?.click()}
              className="absolute -bottom-1 -right-1 w-7 h-7 bg-[var(--color-primary)] rounded-full flex items-center justify-center shadow-md hover:scale-110 transition-transform"
            >
              <Camera className="w-3.5 h-3.5 text-white" />
            </button>
          </div>
          <div>
            <Button variant="outline" size="sm" onClick={() => fileRef.current?.click()} loading={uploading}>
              {uploading ? 'Uploading…' : 'Change Photo'}
            </Button>
            <p className="text-xs text-[var(--color-text)] opacity-40 mt-1">JPG, PNG up to 2MB</p>
          </div>
        </div>
        <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
      </motion.div>

      {/* Form */}
      <motion.div
        className="bg-white/60 dark:bg-white/5 backdrop-blur-sm rounded-2xl border border-black/10 dark:border-white/10 p-6"
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input label="Full Name" placeholder="Zeyad Muhammad Khalil" error={errors.name?.message} {...register('name')} />
          <Input label="Username" placeholder="zeyad.tech" error={errors.username?.message} {...register('username')} />
          <Textarea label="Bio" placeholder="React Frontend Engineer • Tech Content Creator" className="h-20" {...register('bio')} />
          {errors.bio && <p className="text-xs text-[var(--color-accent)]">{errors.bio.message}</p>}

          <div className="flex items-center gap-3 p-3 rounded-xl border border-black/10 dark:border-white/10">
            <input type="checkbox" id="verified" {...register('verified')} className="w-4 h-4 accent-[var(--color-primary)]" />
            <label htmlFor="verified" className="flex items-center gap-2 text-sm text-[var(--color-text)] opacity-70 cursor-pointer">
              <BadgeCheck className="w-4 h-4 text-[var(--color-primary)]" />
              Show verified badge
            </label>
          </div>

          <Button type="submit" variant="primary" loading={saving} className="w-full">
            Save Profile
          </Button>
        </form>
      </motion.div>
    </div>
  );
}
