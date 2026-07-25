import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Pencil, Trash2, Eye, EyeOff, GripVertical, Search, ImageOff } from 'lucide-react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useLinks } from '../../hooks/useLinks';
import { useCategories } from '../../hooks/useCategories';
import { Button } from '../../components/ui/Button';
import { Input, Textarea, Select } from '../../components/ui/Input';
import { Modal } from '../../components/ui/Modal';
import { PlatformIcon } from '../../components/public/PlatformIcon';
import { IconUploader } from '../../components/ui/IconUploader';
import { getPlatformColor } from '../../lib/utils';
import type { Platform } from '../../types';
import toast from 'react-hot-toast';

// Predefined icon names (excludes "Nothing" — replaced by "none" handled separately)
const ICON_OPTIONS = [
  'github', 'linkedin', 'instagram', 'facebook', 'youtube',
  'tiktok', 'twitter', 'discord', 'whatsapp', 'email', 'portfolio', 'behance', 'dribbble',
];

type IconMode = 'predefined' | 'none' | 'custom';

const schema = z.object({
  name: z.string().min(1, 'Name is required'),
  url: z.string().min(1, 'URL is required'),
  icon: z.string(),
  description: z.string(),
  category_id: z.string(),
  button_text: z.string(),
  display_order: z.coerce.number(),
  is_visible: z.boolean(),
});

type FormData = {
  name: string;
  url: string;
  icon: string;
  description: string;
  category_id: string;
  button_text: string;
  display_order: number;
  is_visible: boolean;
};

export function Platforms() {
  const { platforms, loading, addPlatform, updatePlatform, deletePlatform, toggleVisibility, reorderPlatforms } = useLinks();
  const { categories } = useCategories();
  const [modalOpen, setModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Platform | null>(null);
  const [search, setSearch] = useState('');
  const [deleting, setDeleting] = useState<string | null>(null);

  // Icon mode state for the modal
  const [iconMode, setIconMode] = useState<IconMode>('predefined');
  const [uploadedIconUrl, setUploadedIconUrl] = useState<string | null>(null);

  const { register, handleSubmit, reset, setValue, watch, formState: { errors } } = useForm<FormData>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(schema) as any,
    defaultValues: { icon: 'github', button_text: 'Visit', is_visible: true, display_order: platforms.length },
  });

  const selectedIcon = watch('icon');

  const openAdd = () => {
    reset({ icon: 'github', button_text: 'Visit', is_visible: true, display_order: platforms.length, name: '', url: '', description: '', category_id: '' });
    setIconMode('predefined');
    setUploadedIconUrl(null);
    setEditTarget(null);
    setModalOpen(true);
  };

  const openEdit = (p: Platform) => {
    setEditTarget(p);
    reset({
      name: p.name, url: p.url, icon: p.icon, description: p.description,
      category_id: p.category_id || '', button_text: p.button_text,
      display_order: p.display_order, is_visible: p.is_visible,
    });

    // Determine icon mode from saved data
    if (p.icon_url) {
      setIconMode('custom');
      setUploadedIconUrl(p.icon_url);
    } else if (!p.icon || p.icon === 'none') {
      setIconMode('none');
      setUploadedIconUrl(null);
    } else {
      setIconMode('predefined');
      setUploadedIconUrl(null);
    }

    setModalOpen(true);
  };

  const onSubmit = async (data: FormData) => {
    // Determine final icon values based on mode
    let finalIcon = data.icon;
    let finalIconUrl: string | null = null;

    if (iconMode === 'none') {
      finalIcon = 'none';
      finalIconUrl = null;
    } else if (iconMode === 'custom') {
      finalIconUrl = uploadedIconUrl;
      finalIcon = data.icon || 'none';
    }
    // 'predefined' mode: use data.icon, no icon_url

    // Only include icon_url in the DB payload when it is actually set.
    // This prevents "column does not exist" errors on databases that haven't
    // run migration 002 yet (icon_url column is optional / additive).
    const payload: Record<string, unknown> = { ...data, icon: finalIcon };
    if (finalIconUrl !== null) {
      payload.icon_url = finalIconUrl;
    }

    if (editTarget) {
      const { error } = await updatePlatform(editTarget.id, payload as Partial<Platform>);
      if (error) toast.error(`Failed to update: ${error.message}`);
      else { toast.success('Platform updated!'); setModalOpen(false); }
    } else {
      const { error } = await addPlatform({ ...payload, click_count: 0 } as Platform);
      if (error) toast.error(`Failed to add: ${error.message}`);
      else { toast.success('Platform added!'); setModalOpen(false); }
    }
  };

  const handleDelete = async (id: string) => {
    setDeleting(id);
    const { error } = await deletePlatform(id);
    if (error) toast.error('Failed to delete');
    else toast.success('Deleted!');
    setDeleting(null);
  };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const handleDragEnd = (result: any) => {
    if (!result.destination) return;
    const reordered = Array.from(filtered);
    const [removed] = reordered.splice(result.source.index, 1);
    reordered.splice(result.destination.index, 0, removed);
    reorderPlatforms(reordered);
  };

  const handleToggleVisibility = async (p: Platform) => {
    const { error } = await toggleVisibility(p.id, !p.is_visible);
    if (error) toast.error('Failed to update visibility');
    else toast.success(p.is_visible ? 'Platform hidden' : 'Platform visible');
  };

  const filtered = platforms.filter(p =>
    !search || p.name.toLowerCase().includes(search.toLowerCase())
  );

  // Helper: which icon to show in the admin list row
  const getRowIcon = (p: Platform) => (
    <PlatformIcon name={p.icon} color={getPlatformColor(p.icon)} size={20} iconUrl={p.icon_url} />
  );

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-[var(--color-text)]">Platforms</h1>
          <p className="text-sm text-[var(--color-text)] opacity-50 mt-0.5">{platforms.length} platforms total</p>
        </div>
        <Button variant="primary" onClick={openAdd}>
          <Plus className="w-4 h-4" /> Add Platform
        </Button>
      </div>

      {/* Search */}
      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 opacity-40" />
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search platforms…"
          className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-black/10 dark:border-white/10 bg-black/5 dark:bg-white/5 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/50"
        />
      </div>

      {/* Drag & Drop list */}
      <DragDropContext onDragEnd={handleDragEnd}>
        <Droppable droppableId="platforms">
          {(provided) => (
            <div {...provided.droppableProps} ref={provided.innerRef} className="space-y-2">
              <AnimatePresence>
                {filtered.map((p, i) => {
                  const color = getPlatformColor(p.icon);
                  const cat = categories.find(c => c.id === p.category_id);
                  const hasIcon = p.icon_url || (p.icon && p.icon !== 'none');
                  return (
                    <Draggable key={p.id} draggableId={p.id} index={i}>
                      {(drag, snapshot) => (
                        <motion.div
                          ref={drag.innerRef}
                          {...drag.draggableProps}
                          className={`flex items-center gap-3 p-4 rounded-2xl border bg-white/60 dark:bg-white/5 backdrop-blur-sm transition-all ${
                            snapshot.isDragging ? 'shadow-2xl border-[var(--color-primary)]/50 scale-102' : 'border-black/10 dark:border-white/10'
                          } ${!p.is_visible ? 'opacity-50' : ''}`}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -10 }}
                          transition={{ delay: i * 0.03 }}
                        >
                          {/* Drag handle */}
                          <div {...drag.dragHandleProps} className="cursor-grab active:cursor-grabbing text-[var(--color-text)] opacity-30 hover:opacity-60">
                            <GripVertical className="w-4 h-4" />
                          </div>

                          {/* Icon */}
                          <div
                            className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                            style={{ backgroundColor: hasIcon ? `${color}15` : 'transparent' }}
                          >
                            {hasIcon ? getRowIcon(p) : (
                              <ImageOff className="w-4 h-4 opacity-20" />
                            )}
                          </div>

                          {/* Info */}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <p className="text-sm font-semibold text-[var(--color-text)] truncate">{p.name}</p>
                              {cat && (
                                <span className="text-xs px-1.5 py-0.5 rounded-full" style={{ backgroundColor: `${cat.color}20`, color: cat.color }}>
                                  {cat.name}
                                </span>
                              )}
                              {p.icon_url && (
                                <span className="text-xs px-1.5 py-0.5 rounded-full bg-[var(--color-primary)]/10 text-[var(--color-primary)]">
                                  Custom icon
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-[var(--color-text)] opacity-40 truncate">{p.url}</p>
                          </div>

                          {/* Clicks badge */}
                          <span className="text-xs text-[var(--color-text)] opacity-40 flex-shrink-0 hidden sm:block">
                            {p.click_count || 0} clicks
                          </span>

                          {/* Actions */}
                          <div className="flex items-center gap-1.5 flex-shrink-0">
                            <button
                              onClick={() => handleToggleVisibility(p)}
                              className="p-1.5 rounded-lg hover:bg-black/10 dark:hover:bg-white/10 transition-colors"
                              title={p.is_visible ? 'Hide' : 'Show'}
                            >
                              {p.is_visible ? <Eye className="w-4 h-4 text-[var(--color-primary)]" /> : <EyeOff className="w-4 h-4 opacity-40" />}
                            </button>
                            <button
                              onClick={() => openEdit(p)}
                              className="p-1.5 rounded-lg hover:bg-black/10 dark:hover:bg-white/10 transition-colors"
                            >
                              <Pencil className="w-4 h-4 opacity-60" />
                            </button>
                            <button
                              onClick={() => handleDelete(p.id)}
                              disabled={deleting === p.id}
                              className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                            >
                              <Trash2 className="w-4 h-4 text-[var(--color-accent)]" />
                            </button>
                          </div>
                        </motion.div>
                      )}
                    </Draggable>
                  );
                })}
              </AnimatePresence>
              {provided.placeholder}
            </div>
          )}
        </Droppable>
      </DragDropContext>

      {filtered.length === 0 && !loading && (
        <div className="text-center py-16 text-[var(--color-text)] opacity-40">
          <div className="text-5xl mb-3">🔗</div>
          <p className="text-sm">No platforms yet. Add your first one!</p>
        </div>
      )}

      {/* Add/Edit Modal */}
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editTarget ? 'Edit Platform' : 'Add Platform'}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input label="Platform Name" placeholder="GitHub" error={errors.name?.message} {...register('name')} />
          <Input label="URL" placeholder="https://github.com/username" error={errors.url?.message} {...register('url')} />
          <Textarea label="Description" placeholder="Check out my open source work" {...register('description')} />
          <Input label="Button Text" placeholder="Visit" {...register('button_text')} />

          {/* ── Icon Selector ── */}
          <div>
            <label className="text-sm font-medium text-[var(--color-text)] opacity-70 mb-2 block">Icon</label>

            {/* Mode tabs */}
            <div className="flex gap-1 p-1 rounded-xl bg-black/5 dark:bg-white/5 mb-3">
              {([ ['predefined', 'Predefined'], ['none', 'No Icon'], ['custom', 'Upload'] ] as [IconMode, string][]).map(([mode, label]) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setIconMode(mode)}
                  className={`flex-1 text-xs py-1.5 rounded-lg font-medium transition-all ${
                    iconMode === mode
                      ? 'bg-white dark:bg-white/10 shadow-sm text-[var(--color-text)]'
                      : 'text-[var(--color-text)] opacity-50 hover:opacity-80'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {/* Predefined icons grid */}
            {iconMode === 'predefined' && (
              <div className="grid grid-cols-7 gap-2">
                {ICON_OPTIONS.map(icon => {
                  const color = getPlatformColor(icon);
                  return (
                    <button
                      key={icon}
                      type="button"
                      onClick={() => setValue('icon', icon)}
                      className={`p-2 rounded-xl flex items-center justify-center transition-all border ${
                        selectedIcon === icon
                          ? 'border-[var(--color-primary)] bg-[var(--color-primary)]/10 scale-110'
                          : 'border-black/10 dark:border-white/10 hover:border-[var(--color-primary)]/50'
                      }`}
                      title={icon}
                    >
                      <PlatformIcon name={icon} color={selectedIcon === icon ? color : '#999'} size={18} />
                    </button>
                  );
                })}
              </div>
            )}

            {/* No icon */}
            {iconMode === 'none' && (
              <div className="flex items-center gap-3 p-3 rounded-xl border border-dashed border-black/10 dark:border-white/10 text-[var(--color-text)] opacity-50">
                <ImageOff className="w-5 h-5" />
                <span className="text-sm">No icon will be shown for this platform.</span>
              </div>
            )}

            {/* Custom upload */}
            {iconMode === 'custom' && (
              <IconUploader
                currentUrl={uploadedIconUrl}
                onUpload={(url) => setUploadedIconUrl(url)}
                onClear={() => setUploadedIconUrl(null)}
              />
            )}
          </div>

          <Select
            label="Category"
            options={categories.map(c => ({ value: c.id, label: c.name }))}
            {...register('category_id')}
          />

          <div className="flex items-center gap-3">
            <input type="checkbox" id="is_visible" {...register('is_visible')} className="w-4 h-4 accent-[var(--color-primary)]" />
            <label htmlFor="is_visible" className="text-sm text-[var(--color-text)] opacity-70">Visible on public page</label>
          </div>

          <div className="flex gap-3 pt-2">
            <Button type="button" variant="ghost" onClick={() => setModalOpen(false)} className="flex-1">Cancel</Button>
            <Button type="submit" variant="primary" className="flex-1">{editTarget ? 'Save Changes' : 'Add Platform'}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
