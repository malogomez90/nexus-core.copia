import sys
import os
# Añade la raíz del proyecto al path para encontrar db.py y otros módulos
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

import psycopg2
from dotenv import load_dotenv
from db import get_conn

load_dotenv()

# El email proporcionado por el usuario. 
USER_EMAIL_TO_RECHARGE = "popo@correo.es"
NEW_CREDIT_AMOUNT = 100

def recharge_user_credits():
    """Conecta a la BD y resetea los créditos de un usuario."""
    conn = None
    try:
        print(f"INFO: Intentando recargar {NEW_CREDIT_AMOUNT} créditos al usuario: {USER_EMAIL_TO_RECHARGE}")
        
        conn = get_conn()
        cur = conn.cursor()
        
        # Consulta para actualizar créditos
        # Usamos RETURNING para verificar si se actualizó alguna fila y obtener datos útiles
        cur.execute(
            "UPDATE users SET credits = %s WHERE email = %s RETURNING id, full_name, credits", 
            (NEW_CREDIT_AMOUNT, USER_EMAIL_TO_RECHARGE)
        )
        
        if cur.rowcount == 0:
            print("ERROR: No se encontró ningún usuario con ese email.")
            conn.rollback()
        else:
            user_data = cur.fetchone()
            conn.commit()
            print(f"SUCCESS: Usuario ID {user_data[0]} ({user_data[1]}) recargado.")
            print(f"   Nuevos créditos: {user_data[2]}")

    except psycopg2.OperationalError as e:
        print(f"DB_ERROR: Asegúrese de que PostgreSQL esté corriendo y la configuración en DB_CONFIG sea correcta. Detalles: {e}")
    except Exception as e:
        if conn:
            conn.rollback()
        print(f"UNEXPECTED_ERROR: {e}")
    finally:
        if conn:
            conn.close()

if __name__ == "__main__":
    recharge_user_credits()
