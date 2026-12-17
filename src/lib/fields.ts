import { element } from './ui';

import { records, keys, validateRecord, type Catalog, type Field, type Row } from './contract';

function title(value: string) {
  return value.length === 2 ? value.toUpperCase() : value.replaceAll('_', ' ');
}

function field(key: string, spec: Field, value: any, locked: boolean) {
  const { type, required, label, options } = spec;
  const description = label + (required ? ' *' : '');
  if (type === 'flags' || type === 'range') {
    const group = element('fieldset');
    group.append(element('legend', description));
    for (const [i, v] of (options ?? ['Minimum', 'Maximum']).entries()) {
      const choice = element('label', title(v));
      const input = element('input');
      input.name = key;
      if (type === 'flags') {
        input.type = 'checkbox';
        input.value = v;
        input.checked = value?.includes(v) ?? false;
        choice.prepend(input);
      } else {
        input.type = 'number';
        input.step = 'any';
        input.min = '0';
        input.value = value?.[i] ?? '';
        choice.append(input);
      }
      group.append(choice);
    }
    return group;
  }
  const wrapper = element('label', description);
  let input: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;
  if (type === 'choice' || type === 'boolean') {
    input = element('select');
    input.add(new Option(required ? 'Choose…' : 'Unknown', ''));
    for (const v of options ?? ['true', 'false'])
      input.add(new Option(v === 'true' ? 'Yes' : v === 'false' ? 'No' : title(v), v));
  } else if (type === 'paragraph' || type === 'list') {
    input = element('textarea');
    input.rows = 3;
  } else {
    input = element('input');
    input.type = type === 'https' ? 'url' : (type ?? 'text');
    if (type === 'number') {
      input.min = String(spec.min ?? 0);
      if (spec.max != null) input.max = String(spec.max);
      input.step = String(spec.step ?? 'any');
    }
    if (type === 'date') input.max = new Date().toISOString().slice(0, 10);
    if (spec.pattern) input.pattern = spec.pattern;
    if (type === 'https' || type === 'url') {
      input.pattern = type === 'https' ? 'https://.+' : 'https?://.+';
      input.placeholder = 'https://';
    }
  }
  input.name = key;
  input.required = !!required;
  input.disabled = locked;
  input.value = Array.isArray(value) ? value.join('\n') : (value ?? '');
  wrapper.append(input);
  return wrapper;
}
export function editor(form: HTMLFormElement, table: Catalog, row?: Row) {
  const specs: Record<string, Field> = records[table];
  for (const [key, spec] of Object.entries(specs)) {
    const value = spec.type === 'range' ? row?.typical_tuition_intl_usd[key] : row?.[key];
    form.append(field(key, spec, value, !!row && keys[table].includes(key)));
  }
  return () => {
    const result: Row = {};
    const data = new FormData(form);
    for (const [key, spec] of Object.entries(specs)) {
      if (row && keys[table].includes(key)) {
        result[key] = row[key];
        continue;
      }
      const values = data.getAll(key).map((v) => String(v).trim());
      const raw = values[0];
      if (!raw && spec.required) throw Error('Enter a value for ' + spec.label + '.');
      if (spec.type === 'range') {
        const [low, high] = values;
        if (!!low !== !!high || Number(low) > Number(high))
          throw Error('Check both ends of the tuition range.');
        result.typical_tuition_intl_usd ??= {};
        result.typical_tuition_intl_usd[key] = low ? [Number(low), Number(high)] : null;
      } else if (!raw) result[key] = null;
      else if (spec.type === 'number') result[key] = Number(raw);
      else if (spec.type === 'flags') result[key] = values;
      else if (spec.type === 'boolean') result[key] = raw === 'true';
      else if (spec.type === 'list')
        result[key] = raw
          .split('\n')
          .map((v) => v.trim())
          .filter(Boolean);
      else result[key] = raw;
    }
    return validateRecord(table, result);
  };
}
