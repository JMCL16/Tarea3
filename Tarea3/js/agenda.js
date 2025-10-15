const API_URL = 'http://www.raydelto.org/agenda.php';
        let contactos = [];

        // Cargar contactos al iniciar
        document.addEventListener('DOMContentLoaded', () => {
            cargarContactos();
        });

        // Manejar envío del formulario
        document.getElementById('contactForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            await agregarContacto();
        });

        // Función para cargar contactos
        async function cargarContactos() {
            const contactsList = document.getElementById('contactsList');
            
            try {
                contactsList.innerHTML = '<div class="loading">Cargando contactos...</div>';
                
                const response = await fetch(API_URL, {
                    method: 'GET',
                    mode: 'cors',
                    headers: {
                        'Content-Type': 'application/json'
                    }
                });

                if (!response.ok) {
                    throw new Error('Error al cargar los contactos');
                }

                const data = await response.json();
                console.log('Total de contactos:', data.length);
                
                if (data.length > 0) {
                    console.log('Primer contacto:', JSON.stringify(data[0]));
                    console.log('Último contacto:', JSON.stringify(data[data.length - 1]));
                }
                
                // Verificar si la respuesta es un array o un objeto
                contactos = Array.isArray(data) ? data : [];
                
                // Mostrar solo los últimos 50 contactos para mejor rendimiento
                if (contactos.length > 50) {
                    contactos = contactos.slice(-50);
                }
                
                mostrarContactos();
                
            } catch (error) {
                console.error('Error:', error);
                contactsList.innerHTML = `
                    <div class="error">
                        Error al cargar los contactos. Por favor, intenta nuevamente.
                    </div>
                `;
            }
        }

        // Función para mostrar contactos
        function mostrarContactos() {
            const contactsList = document.getElementById('contactsList');
            
            if (contactos.length === 0) {
                contactsList.innerHTML = `
                    <div class="empty-state">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                            <circle cx="9" cy="7" r="4"></circle>
                            <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                            <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
                        </svg>
                        <p>No hay contactos guardados aún.<br>¡Agrega tu primer contacto!</p>
                    </div>
                `;
                return;
            }

            const contactsHTML = contactos.map(contacto => `
                <div class="contact-card">
                    <div class="contact-name">
                        ${contacto.nombre} ${contacto.apellido}
                    </div>
                    <div class="contact-phone">
                        ${contacto.telefono}
                    </div>
                </div>
            `).join('');

            contactsList.innerHTML = `<div class="contacts-grid">${contactsHTML}</div>`;
        }

        // Función para agregar contacto
        async function agregarContacto() {
            const submitBtn = document.getElementById('submitBtn');
            
            const nombre = document.getElementById('nombre').value.trim();
            const apellido = document.getElementById('apellido').value.trim();
            const telefono = document.getElementById('telefono').value.trim();

            if (!nombre || !apellido || !telefono) {
                mostrarMensaje('Por favor, completa todos los campos', 'error');
                return;
            }

            try {
                submitBtn.disabled = true;
                submitBtn.textContent = 'Guardando...';

                const response = await fetch(API_URL, {
                    method: 'POST',
                    mode: 'cors',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        nombre: nombre,
                        apellido: apellido,
                        telefono: telefono
                    })
                });

                const result = await response.text();
                console.log('Respuesta del servidor:', result);

                mostrarMensaje('Contacto guardado exitosamente', 'success');
                document.getElementById('contactForm').reset();
                
                // Recargar lista de contactos
                await cargarContactos();

            } catch (error) {
                console.error('Error:', error);
                mostrarMensaje(' Error al guardar el contacto. Por favor, intenta nuevamente.', 'error');
            } finally {
                submitBtn.disabled = false;
                submitBtn.textContent = 'Guardar Contacto';
            }
        }

        // Función para mostrar mensajes
        function mostrarMensaje(mensaje, tipo) {
            const messageDiv = document.getElementById('message');
            if (messageDiv) {
                messageDiv.className = tipo;
                messageDiv.textContent = mensaje;
                
                setTimeout(() => {
                    messageDiv.textContent = '';
                    messageDiv.className = '';
                }, 5000);
            }
        }