import { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { HexColorPicker } from 'react-colorful';
import { useCategories } from '../../hooks/useCategories';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Modal } from '../../components/ui/Modal';
import type { Category } from '../../types';
import toast from 'react-hot-toast';

const EMOJI_OPTIONS = ['💼', '🔗', '📱', '🎨', '💬', '🛠️', '🎬', '📸', '✉️', '🌐', '⭐', '🚀'];

const schema = z.object({
  name: z.string().min(1, 'Name required'),
  icon: z.string().min(1, 'Icon required'),
  color: z.string().min(1, 'Color required'),
  display_order: z.number(),
});

type FormData = {
  name: string;
  icon: string;
  color: string;
  display_order: number;
};

export function Categories() {
  const { categories, addCategory, updateCategory, deleteCategory } = useCategories();
  const [modalOpen, setModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Category | null>(null);
  const [showPicker, setShowPicker] = useState(false);
  const [pickerColor, setPickerColor] = useState('#389efd');

  const { register, handleSubmit, reset, setValue, watch, formState: { errors } } = useForm<FormData>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(schema) as any,
    defaultValues: { icon: '🔗', color: '#389efd', display_order: 0 },
  });

  const selectedIcon = watch('icon');
  const selectedColor = watch('color');

  const openAdd = () => {
    reset({ icon: '🔗', color: '#389efd', display_order: categories.length });
    setPickerColor('#389efd');
    setEditTarget(null);
    setModalOpen(true);
  };

  const openEdit = (c: Category) => {
    setEditTarget(c);
    reset({ name: c.name, icon: c.icon, color: c.color, display_order: c.display_order });
    setPickerColor(c.color);
    setModalOpen(true);
  };

  const onSubmit = async (data: FormData) => {
    if (editTarget) {
      const { error } = await updateCategory(editTarget.id, data);
      if (error) toast.error('Failed to update');
      else { toast.success('Category updated!'); setModalOpen(false); }
    } else {
      const { error } = await addCategory(data);
      if (error) toast.error('Failed to add');
      else { toast.success('Category added!'); setModalOpen(false); }
    }
  };

  const handleDelete = async (id: string) => {
    const { error } = await deleteCategory(id);
    if (error) toast.error('Failed to delete');
    else toast.success('Deleted!');
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-[var(--color-text)]">Categories</h1>
          <p className="text-sm text-[var(--color-text)] opacity-50 mt-0.5">{categories.length} categories</p>
        </div>
        <Button variant="primary" onClick={openAdd}>
          <Plus className="w-4 h-4" /> Add Category
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {categories.map((cat, i) => (
          <motion.div
            key={cat.id}
            className="bg-white/60 dark:bg-white/5 backdrop-blur-sm rounded-2xl border border-black/10 dark:border-white/10 p-5 group"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.07 }}
            whileHover={{ y: -2 }}
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl"
                  style={{ backgroundColor: `${cat.color}20` }}
                >
                  {cat.icon}
                </div>
                <div>
                  <p className="font-semibold text-[var(--color-text)]">{cat.name}</p>
                  <div className="flex items-center gap-1.5 mt-1">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: cat.color }} />
                    <span className="text-xs text-[var(--color-text)] opacity-40">{cat.color}</span>
                  </div>
                </div>
              </div>
              <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button onClick={() => openEdit(cat)} className="p-1.5 rounded-lg hover:bg-black/10 dark:hover:bg-white/10">
                  <Pencil className="w-3.5 h-3.5 opacity-60" />
                </button>
                <button onClick={() => handleDelete(cat.id)} className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20">
                  <Trash2 className="w-3.5 h-3.5 text-[var(--color-accent)]" />
                </button>
              </div>
            </div>
          </motion.div>
        ))}

        {categories.length === 0 && (
          <div className="col-span-full text-center py-16 text-[var(--color-text)] opacity-40">
            <div className="text-5xl mb-3">📂</div>
            <p className="text-sm">No categories yet.</p>
          </div>
        )}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editTarget ? 'Edit Category' : 'Add Category'}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input label="Category Name" placeholder="Social Media" error={errors.name?.message} {...register('name')} />

          {/* Icon */}
          <div>
            <label className="text-sm font-medium text-[var(--color-text)] opacity-70 mb-2 block">Icon</label>
            <div className="flex flex-wrap gap-2">
              {EMOJI_OPTIONS.map(emoji => (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => setValue('icon', emoji)}
                  className={`w-9 h-9 rounded-xl text-lg flex items-center justify-center transition-all border ${
                    selectedIcon === emoji ? 'border-[var(--color-primary)] bg-[var(--color-primary)]/10 scale-110' : 'border-black/10 dark:border-white/10'
                  }`}
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>

          {/* Color */}
          <div>
            <label className="text-sm font-medium text-[var(--color-text)] opacity-70 mb-2 block">Color</label>
            <button
              type="button"
              onClick={() => setShowPicker(!showPicker)}
              className="flex items-center gap-2 px-3 py-2 rounded-xl border border-black/10 dark:border-white/10 hover:border-[var(--color-primary)]/50 transition-colors"
            >
              <div className="w-5 h-5 rounded-md shadow-sm" style={{ backgroundColor: selectedColor }} />
              <span className="text-sm text-[var(--color-text)] opacity-70">{selectedColor}</span>
            </button>
            {showPicker && (
              <div className="mt-2">
                <HexColorPicker
                  color={pickerColor}
                  onChange={(c) => { setPickerColor(c); setValue('color', c); }}
                />
              </div>
            )}
          </div>

          <div className="flex gap-3 pt-2">
            <Button type="button" variant="ghost" onClick={() => setModalOpen(false)} className="flex-1">Cancel</Button>
            <Button type="submit" variant="primary" className="flex-1">{editTarget ? 'Save' : 'Add'}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
