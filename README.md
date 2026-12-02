E2E Sprint1 implementation sample with Chrome Identity + PBKDF2 + AES-GCM + Vault flow.
# VaultExt E2E Test Package

## Manual de testeo

### Preparacion
1. npm install
2. npm test

### Caso 1 - Crear Vault
- Inicializar con password y profileId
- Verificar ownerProfileId
- Verificar accounts vacio

### Caso 2 - Unlock correcto
- Mismo profileId
- Password correcta
- Debe recuperar VaultKey

### Caso 3 - Cuenta Chrome distinta
- profileId distinto
- Debe lanzar error

### Caso 4 - Cifrado
- Cifrar secreto TOTP
- Verificar que ciphertext != secreto

### Caso 5 - TOTP
- Generar codigo de 6 digitos

# VaultExt

Extensión de Chrome basada en React y Manifest V3 para gestionar códigos TOTP.

## Estado actual — Etapa 2

- Nuevas bóvedas: formato `2` con Argon2id.
- Argon2id: `64 MiB`, `3` passes, `4` lanes y salida de `32` bytes.
- Compatible con bóvedas antiguas formato `1` mediante PBKDF2-SHA256.
- AES-GCM-256 para envolver la clave de bóveda y cifrar secretos.
- AES-GCM usa nonce aleatorio de 12 bytes por operación y verifica su etiqueta autenticada.
- Pruebas de integración y vectores criptográficos con Vitest.

## Vectores de referencia

- Argon2id: RFC 9106, sección 5.3, con secreto y associated data completos.
- AES-GCM: NIST SP 800-38D / GCM CAVP. Las pruebas también verifican rechazo de ciphertext alterado.

La implementación Argon2id usa `@noble/hashes/argon2`, una implementación JavaScript sin WASM ni dependencias nativas. Los parámetros se guardan con la bóveda para permitir desbloqueos deterministas.

## Desarrollo

```bash
npm install
npm run dev
npm test
npm run build
```

Para cargar la extensión: abrir `chrome://extensions`, activar modo desarrollador y cargar `dist` después de ejecutar `npm run build`.

## Modelo de identidad actual

`getProfileUserInfo()` obtiene metadatos nominales del perfil. No constituye autenticación OAuth verificable ni reemplaza la contraseña maestra.
