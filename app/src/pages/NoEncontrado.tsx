// Pantalla para una dirección que no existe dentro de la app. No muestra la dirección pedida.

import { IonContent, IonPage, useIonRouter } from '@ionic/react';
import type { ReactElement } from 'react';

export default function NoEncontrado({ coach }: { coach: boolean }): ReactElement {
  const router = useIonRouter();
  const destino = coach ? '/coach' : '/plan';
  return (
    <IonPage>
      <IonContent className="plan">
        <div className="pantalla-error">
          <h1>Esta pantalla no existe</h1>
          <p>{coach ? 'Vuelve al panel del coach y sigue desde ahí.' : 'Vuelve a tu plan y sigue desde ahí.'}</p>
          <button className="boton" onClick={() => router.push(destino, 'root', 'replace')}>
            {coach ? 'Ir al panel del coach' : 'Ir a mi plan'}
          </button>
        </div>
      </IonContent>
    </IonPage>
  );
}
