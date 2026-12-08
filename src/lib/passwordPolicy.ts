export const PASSWORD_REQUIREMENTS = [
  {
    id: 'length',
    label: 'Al menos 10 caracteres',
    test: (password: string) => password.length >= 10,
  },
  {
    id: 'uppercase',
    label: 'Una letra mayúscula',
    test: (password: string) => /\p{Lu}/u.test(password),
  },
  {
    id: 'lowercase',
    label: 'Una letra minúscula',
    test: (password: string) => /\p{Ll}/u.test(password),
  },
  {
    id: 'number',
    label: 'Un número',
    test: (password: string) => /\p{N}/u.test(password),
  },
  {
    id: 'symbol',
    label: 'Un símbolo',
    test: (password: string) => /[^\p{L}\p{N}]/u.test(password),
  },
] as const;

export function isStrongPassword(password: string): boolean {
  return PASSWORD_REQUIREMENTS.every(requirement => requirement.test(password));
}
