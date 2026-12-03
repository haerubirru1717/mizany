import React, { useState, useEffect } from 'react'
import { AmalItem, CustomAmalType } from '../types'
import { X, CheckSquare, Target, Hash, Coins, Trash2, Lock, LucideIcon } from 'lucide-react'

interface AmalFormModalProps {
  isOpen: boolean
  editingItem?: AmalItem | null
  onClose: () => void
  onSave: (data: {
    id?: string
    name: string
    type: CustomAmalType
    target?: number
    unit?: string
  }) => void
  onDelete?: (id: string) => void
}

const TYPE_OPTIONS: {
  value: CustomAmalType
  label: string
  desc: string
  icon: LucideIcon
}[] = [
  { value: 'checklist', label: 'Ceklist', desc: 'Selesai / belum', icon: CheckSquare },
  { value: 'target', label: 'Target', desc: 'Mis. 1 juz / 20 hal', icon: Target },
  { value: 'counter', label: 'Hitungan', desc: 'Tambah bebas (+1)', icon: Hash },
  { value: 'amount', label: 'Nominal', desc: 'Jumlah Rupiah (Rp)', icon: Coins },
]

const UNIT_PRESETS = ['juz', 'halaman', 'rakaat', 'kali', 'menit']

export const AmalFormModal: React.FC<AmalFormModalProps> = ({
  isOpen,
  editingItem,
  onClose,
  onSave,
  onDelete,
}) => {
  const [name, setName] = useState('')
  const [type, setType] = useState<CustomAmalType>('checklist')
  const [target, setTarget] = useState('1')
  const [unit, setUnit] = useState('juz')
  const [confirmDelete, setConfirmDelete] = useState(false)

  useEffect(() => {
    if (!isOpen) return
    setConfirmDelete(false)
    if (editingItem && editingItem.type !== 'prayers') {
      setName(editingItem.name)
      setType(editingItem.type)
      setTarget(String(editingItem.target || 1))
      setUnit(editingItem.unit || (editingItem.type === 'target' ? 'juz' : ''))
    } else {
      setName('')
      setType('checklist')
      setTarget('1')
      setUnit('juz')
    }
  }, [isOpen, editingItem])

  useEffect(() => {
    if (!isOpen) return
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [isOpen, onClose])

  if (!isOpen) return null

  const isEditing = Boolean(editingItem && editingItem.type === 'target')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (isEditing && editingItem) {
      const parsedTarget = Math.max(1, Math.min(100000, Number(target) || 1))
      onSave({
        id: editingItem.id,
        name: editingItem.name,
        type: 'target',
        target: parsedTarget,
        unit: editingItem.unit,
      })
      onClose()
      return
    }

    const trimmedName = name.trim()
    if (!trimmedName) return

    const parsedTarget = Math.max(1, Math.min(100000, Number(target) || 1))
    const trimmedUnit = unit.trim()

    onSave({
      name: trimmedName,
      type,
      target: type === 'target' ? parsedTarget : undefined,
      unit:
        type === 'target'
          ? trimmedUnit || 'kali'
          : type === 'counter'
          ? trimmedUnit || undefined
          : undefined,
    })
    onClose()
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#202124]/60 backdrop-blur-sm p-0 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={isEditing ? 'Ubah target amal' : 'Tambah amal baru'}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-white dark:bg-[#181B22] border border-[#E5E7EB] dark:border-white/10 rounded-t-3xl sm:rounded-2xl p-5 pb-[calc(24px+env(safe-area-inset-bottom))] sm:pb-6 shadow-floating view-enter"
      >
        {/* Grab handle on mobile */}
        <div className="w-10 h-1 rounded-full bg-[#DADCE0] dark:bg-white/20 mx-auto mb-3 sm:hidden" />

        {/* Header */}
        <div className="flex items-start justify-between gap-2 mb-4">
          <div>
            <h3 className="text-lg font-normal tracking-tight text-[#202124] dark:text-[#E8EAED]">
              {isEditing ? 'Ubah Target Harian' : 'Tambah Amal Baru'}
            </h3>
            <p className="text-xs text-[#5F6368] dark:text-[#9AA0A6] mt-0.5">
              {isEditing
                ? 'Sesuaikan jumlah target tanpa mengubah riwayat laporan'
                : 'Catat kebiasaan ibadah atau target harianmu sendiri'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-[#F8F9FA] dark:bg-[#222630] border border-[#E5E7EB] dark:border-white/10 text-[#5F6368] dark:text-[#9AA0A6] hover:text-[#202124] dark:hover:text-[#E8EAED] flex items-center justify-center cursor-pointer transition-colors duration-150 shrink-0"
            aria-label="Tutup form"
          >
            <X size={16} strokeWidth={1.75} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {isEditing && editingItem ? (
            <div className="space-y-3 pt-2 border-t border-[#F1F3F4] dark:border-white/[0.07]">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <div className="text-sm font-semibold text-[#202124] dark:text-[#E8EAED]">{editingItem.name}</div>
                  <div className="text-xs text-[#5F6368] dark:text-[#9AA0A6]">
                    Tipe Target · Satuan: <strong className="font-semibold text-[#202124] dark:text-[#E8EAED]">{editingItem.unit || 'kali'}</strong>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#F8F9FA] dark:bg-[#222630] border border-[#E5E7EB] dark:border-white/10 text-[11px] font-medium text-[#5F6368] dark:text-[#9AA0A6] shrink-0">
                  <Lock size={12} strokeWidth={1.75} aria-hidden="true" />
                  Terkunci
                </span>
              </div>

              <div>
                <label
                  htmlFor="amal-edit-target-input"
                  className="text-xs font-medium text-[#3C4043] dark:text-[#BDC1C6] block mb-1.5"
                >
                  Jumlah Target ({editingItem.unit || 'kali'})
                </label>
                <input
                  id="amal-edit-target-input"
                  type="number"
                  min={1}
                  max={100000}
                  inputMode="numeric"
                  autoFocus
                  required
                  value={target}
                  onChange={(e) => setTarget(e.target.value)}
                  className="w-full px-3.5 py-3 rounded-xl border border-[#DADCE0] dark:border-white/15 bg-white dark:bg-[#222630] font-mono text-base font-semibold text-[#1A73E8] dark:text-[#8AB4F8] tabular-nums focus:outline-none focus:border-[#1A73E8] dark:focus:border-[#8AB4F8]"
                />
              </div>

              <p className="text-xs text-[#5F6368] dark:text-[#9AA0A6] leading-relaxed">
                Nama, tipe, dan satuan dikunci agar laporan riwayat tetap akurat. Jika ingin amal berbeda, hapus lalu buat amal baru.
              </p>
            </div>
          ) : (
            <>
              {/* Nama Amal */}
              <div>
                <label
                  htmlFor="amal-name-input"
                  className="text-xs font-medium text-[#3C4043] dark:text-[#BDC1C6] block mb-1.5"
                >
                  Nama Amal
                </label>
                <input
                  id="amal-name-input"
                  type="text"
                  required
                  autoFocus
                  maxLength={45}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Mis. Baca Qur'an, Sholat Dhuha, Sedekah"
                  className="w-full px-3.5 py-3 rounded-xl border border-[#DADCE0] dark:border-white/15 bg-white dark:bg-[#222630] text-sm font-medium text-[#202124] dark:text-[#E8EAED] placeholder:text-[#70757A] dark:placeholder:text-[#9AA0A6] focus:outline-none focus:border-[#1A73E8] dark:focus:border-[#8AB4F8]"
                />
              </div>

              {/* Tipe Catatan Selector */}
              <div>
                <span className="text-xs font-medium text-[#3C4043] dark:text-[#BDC1C6] block mb-1.5">Tipe Catatan</span>
                <div className="grid grid-cols-2 gap-2">
                  {TYPE_OPTIONS.map((opt) => {
                    const Icon = opt.icon
                    const active = type === opt.value
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setType(opt.value)}
                        aria-pressed={active}
                        className={`p-3 rounded-xl border text-left flex items-start gap-2.5 cursor-pointer transition-colors ${
                          active
                            ? 'bg-[#202124] dark:bg-[#E8EAED] border-[#202124] dark:border-[#E8EAED] text-white dark:text-[#111317]'
                            : 'bg-white dark:bg-[#222630] border-[#E5E7EB] dark:border-white/10 text-[#202124] dark:text-[#E8EAED] hover:border-[#202124]/40'
                        }`}
                      >
                        <div
                          className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                            active
                              ? 'bg-white/15 dark:bg-black/10 text-white dark:text-[#111317]'
                              : 'bg-[#F8F9FA] dark:bg-[#181B22] text-[#5F6368] dark:text-[#9AA0A6]'
                          }`}
                        >
                          <Icon size={16} strokeWidth={1.75} aria-hidden="true" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-semibold leading-tight">{opt.label}</div>
                          <div
                            className={`text-[11px] mt-0.5 leading-tight ${
                              active
                                ? 'text-white/75 dark:text-[#111317]/75'
                                : 'text-[#5F6368] dark:text-[#9AA0A6]'
                            }`}
                          >
                            {opt.desc}
                          </div>
                        </div>
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Target + Satuan fields */}
              {type === 'target' && (
                <div className="space-y-3 pt-3 border-t border-[#F1F3F4] dark:border-white/[0.07]">
                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label
                        htmlFor="amal-target-input"
                        className="text-xs font-medium text-[#3C4043] dark:text-[#BDC1C6] block mb-1"
                      >
                        Jumlah Target
                      </label>
                      <input
                        id="amal-target-input"
                        type="number"
                        min={1}
                        max={100000}
                        inputMode="numeric"
                        required
                        value={target}
                        onChange={(e) => setTarget(e.target.value)}
                        placeholder="1"
                        className="w-full px-3 py-2.5 rounded-xl border border-[#E5E7EB] dark:border-white/15 bg-white dark:bg-[#222630] font-mono text-sm font-semibold text-[#202124] dark:text-[#E8EAED] tabular-nums focus:outline-none focus:border-[#1A73E8] dark:focus:border-[#8AB4F8]"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="amal-unit-input"
                        className="text-xs font-medium text-[#3C4043] dark:text-[#BDC1C6] block mb-1"
                      >
                        Satuan
                      </label>
                      <input
                        id="amal-unit-input"
                        type="text"
                        maxLength={20}
                        value={unit}
                        onChange={(e) => setUnit(e.target.value)}
                        placeholder="juz, halaman..."
                        className="w-full px-3 py-2.5 rounded-xl border border-[#E5E7EB] dark:border-white/15 bg-white dark:bg-[#222630] text-sm font-medium text-[#202124] dark:text-[#E8EAED] placeholder:text-[#70757A] dark:placeholder:text-[#9AA0A6] focus:outline-none focus:border-[#1A73E8] dark:focus:border-[#8AB4F8]"
                      />
                    </div>
                  </div>

                  {/* Quick unit preset chips */}
                  <div className="flex flex-wrap gap-1.5">
                    {UNIT_PRESETS.map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setUnit(preset)}
                        className={`min-h-[32px] px-3 py-1 rounded-full text-xs font-medium cursor-pointer transition-colors ${
                          unit.toLowerCase() === preset
                            ? 'bg-[#202124] dark:bg-[#E8EAED] text-white dark:text-[#111317] font-semibold'
                            : 'bg-white dark:bg-[#222630] border border-[#E5E7EB] dark:border-white/10 text-[#5F6368] dark:text-[#9AA0A6] hover:border-[#202124]'
                        }`}
                      >
                        {preset}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Optional unit for Counter */}
              {type === 'counter' && (
                <div>
                  <label
                    htmlFor="amal-counter-unit"
                    className="text-xs font-medium text-[#3C4043] dark:text-[#BDC1C6] block mb-1.5"
                  >
                    Satuan (opsional)
                  </label>
                  <input
                    id="amal-counter-unit"
                    type="text"
                    maxLength={20}
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                    placeholder="Mis. kali, rakaat"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#DADCE0] dark:border-white/15 bg-white dark:bg-[#222630] text-sm text-[#202124] dark:text-[#E8EAED] placeholder:text-[#70757A] dark:placeholder:text-[#9AA0A6] focus:outline-none focus:border-[#1A73E8] dark:focus:border-[#8AB4F8]"
                  />
                </div>
              )}
            </>
          )}

          {/* Actions */}
          <div className="flex items-center gap-2.5 pt-2">
            {editingItem && onDelete && (
              <button
                type="button"
                onClick={() => {
                  if (!confirmDelete) {
                    setConfirmDelete(true)
                    return
                  }
                  onDelete(editingItem.id)
                  onClose()
                }}
                className={`min-h-[44px] px-4 py-2.5 rounded-full border text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors duration-150 ${
                  confirmDelete
                    ? 'border-[#D93025] bg-[#D93025] text-white'
                    : 'border-[#FAD2CF] dark:border-[#EA4335]/30 bg-[#FCE8E6] dark:bg-[#EA4335]/15 text-[#C5221F] dark:text-[#F28B82] hover:bg-[#F9D6D2] dark:hover:bg-[#EA4335]/20'
                }`}
                aria-label="Hapus amal"
              >
                <Trash2 size={15} strokeWidth={1.75} aria-hidden="true" />
                <span>{confirmDelete ? 'Yakin Hapus?' : 'Hapus'}</span>
              </button>
            )}

            <button
              type="submit"
              className="flex-1 min-h-[44px] py-3 px-5 rounded-full bg-[#1A73E8] text-white text-sm font-semibold hover:bg-[#1557B0] active:scale-[0.98] transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer"
            >
              {isEditing ? 'Simpan Target' : 'Simpan Amal'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
