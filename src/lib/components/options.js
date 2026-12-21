// Mantine selects hold string ids. Keep each option row by id so a selection maps back to its typed value.
export const optionsById = options => new Map(options.map(option => [String(option.value), option]));
export const typedValue = (rows, id) => rows.get(id)?.value ?? id;
// Options may repeat a value across types (1 and '1'); an explicit key wins.
export const optionKey = item => item.key ?? (typeof item.value + ':' + item.value);
