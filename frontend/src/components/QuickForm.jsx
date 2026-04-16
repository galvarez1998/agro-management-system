import { useState } from 'react'

export default function QuickForm({ fields, onSubmit, submitLabel = 'Guardar', loading = false }) {
  const initialState = fields.reduce((acc, f) => {
    acc[f.name] = f.defaultValue ?? ''
    return acc
  }, {})
  const [values, setValues] = useState(initialState)

  function handleChange(name, value) {
    setValues(prev => ({ ...prev, [name]: value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    await onSubmit(values)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {fields.map(f => (
        <div key={f.name}>
          <label className="block text-sm font-medium text-gray-700 mb-1">{f.label}</label>
          {f.type === 'select' ? (
            <select
              name={f.name}
              value={values[f.name]}
              onChange={e => handleChange(f.name, e.target.value)}
              required={f.required}
              className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-primary-500"
              style={{ minHeight: 44 }}
            >
              <option value="">Seleccionar...</option>
              {f.options?.map(o => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          ) : f.type === 'textarea' ? (
            <textarea
              name={f.name}
              value={values[f.name]}
              onChange={e => handleChange(f.name, e.target.value)}
              placeholder={f.placeholder}
              required={f.required}
              rows={3}
              className="w-full rounded-xl border border-gray-300 px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none"
            />
          ) : (
            <input
              type={f.type || 'text'}
              name={f.name}
              value={values[f.name]}
              onChange={e => handleChange(f.name, e.target.value)}
              placeholder={f.placeholder}
              required={f.required}
              min={f.min}
              max={f.max}
              step={f.step}
              className="w-full rounded-xl border border-gray-300 px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-primary-500"
              style={{ minHeight: 44 }}
            />
          )}
          {f.hint && <p className="text-xs text-gray-400 mt-1">{f.hint}</p>}
        </div>
      ))}
      <button
        type="submit"
        disabled={loading}
        className="w-full bg-primary-600 text-white font-semibold rounded-xl py-4 text-base active:bg-primary-700 disabled:opacity-60 transition-colors"
        style={{ minHeight: 52 }}
      >
        {loading ? 'Guardando...' : submitLabel}
      </button>
    </form>
  )
}
