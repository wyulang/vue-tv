package io.github.wyulang;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(android.os.Bundle savedInstanceState) {
        registerPlugin(EdgeTTSPlugin.class);
        registerPlugin(DeepSeekPlugin.class);
        super.onCreate(savedInstanceState);
    }
}
