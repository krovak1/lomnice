package cz.krovak1.lomnice;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageInstaller;

/** Zprávy od instalátoru systému. Není veřejná, jiná aplikace ji zavolat nemůže. */
public class Instalace extends BroadcastReceiver {
    @Override
    @SuppressWarnings("deprecation")
    public void onReceive(Context c, Intent i) {
        int k = i.getIntExtra(PackageInstaller.EXTRA_STATUS, PackageInstaller.STATUS_FAILURE);
        if (k == PackageInstaller.STATUS_PENDING_USER_ACTION) {
            Intent okno = i.getParcelableExtra(Intent.EXTRA_INTENT);
            if (okno != null) c.startActivity(okno.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
        } else if (k != PackageInstaller.STATUS_SUCCESS) Most.stav(k, i.getStringExtra(PackageInstaller.EXTRA_STATUS_MESSAGE));
    }
}
