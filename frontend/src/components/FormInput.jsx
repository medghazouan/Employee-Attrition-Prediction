export const FormInput = ({ feature, value, onChange }) => {
  const Icon = feature.icon;

  if (feature.type === 'numerical') {
    return (
      <div>
        <label className="mb-4 flex items-center gap-2 text-slate-700 font-medium">
          <Icon size={20} className="text-blue-500" />
          {feature.name}
        </label>

        <input
          type="number"
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}   // FIXED HERE
          placeholder={`Min: ${feature.min?.toFixed(0)}, Max: ${feature.max?.toFixed(0)}`}
          className="mb-4 w-full rounded-lg border border-slate-300 px-4 py-3 focus:border-blue-500 focus:outline-none"
          min={feature.min}
          max={feature.max}
        />

        <div className="text-sm text-slate-600">
          📊 Range: <strong>{feature.min?.toFixed(0)} - {feature.max?.toFixed(0)}</strong> | Avg: <strong>{feature.mean?.toFixed(2)}</strong>
        </div>
      </div>
    );
  }

  if (feature.type === 'categorical') {
    return (
      <div>
        <label className="mb-4 flex items-center gap-2 text-slate-700 font-medium">
          <Icon size={20} className="text-blue-500" />
          {feature.name}
        </label>

        <select
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}   // FIXED HERE
          className="w-full rounded-lg border border-slate-300 px-4 py-3 focus:border-blue-500 focus:outline-none"
        >
          <option value="">Select {feature.name}</option>
          {feature.options?.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </div>
    );
  }

  return null;
};
