# CoinGecko

Precios de criptomonedas de CoinGecko, con alertas de precio.

## Instalación

1. En Gladys, abra **Integraciones** y luego la tienda de integraciones externas.
2. Busque **CoinGecko** y haga clic en **Instalar**.
3. Espere a que arranque el contenedor: la integración aparece en la lista.

## Configuración

Abra la pestaña **Configuración**:

- **Criptos a seguir**: Identificadores de la API de CoinGecko separados por comas (máximo 20), p. ej. `bitcoin, ethereum, bitcoin-cash`. El identificador está en la URL de la página de la cripto en coingecko.com.
- **Moneda**: Euro, dólar estadounidense o libra esterlina.
- **Umbral de alerta (%)**: Variación en 24 h que dispara _Alerta de precio_. `0` lo desactiva.
- **Clave de API demo de CoinGecko**: Opcional. Una clave demo gratuita aumenta el límite de peticiones; déjela vacía para usar la API pública.
- **Intervalo de actualización (s)**: Frecuencia de lectura de los precios (mínimo un minuto).

El botón **Probar CoinGecko** comprueba la conexión e indica los identificadores que CoinGecko no conoce.

## Uso

Cada cripto se convierte en un dispositivo con dos características: su **precio** y su **variación en 24 h** (%). Añádalos a sus paneles y úselos en sus escenas. La integración necesita Internet (solo nube) y funciona en todos los países.

## Escenas y paneles

- **Activador — Alerta de precio**: se dispara una vez cuando una cripto supera el umbral de alerta en 24 h (filtros: cripto y dirección, subida o bajada). Variables: nombre, identificador, dirección, precio, variación en 24 h, moneda.
- **Acción — Leer el precio de una cripto**: lee una cripto ahora. Salidas: precio, variación en 24 h, moneda.
- **Acción — Actualizar todos los precios**: lee todas las criptos ahora. Salida: número de criptos actualizadas.
- **Widget — Precios de criptos**: mosaicos de precio en vivo (6 criptos como máximo), la moneda y un botón de actualizar.

## Ayuda

¿Una pregunta o un problema? Pregunte en el [foro de la comunidad Gladys](https://community.gladysassistant.com) o abra una issue en el [repositorio de GitHub](https://github.com/gboulvin/gladys-coingecko/issues).
