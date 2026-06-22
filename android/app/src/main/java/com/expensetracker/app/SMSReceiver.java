package com.expensetracker.app;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.os.Bundle;
import android.telephony.SmsMessage;
import android.util.Log;

import com.facebook.react.bridge.Arguments;
import com.facebook.react.bridge.WritableMap;
import com.facebook.react.modules.core.DeviceEventManagerModule;
import com.facebook.react.ReactApplication;
import com.facebook.react.ReactInstanceManager;
import com.facebook.react.bridge.ReactContext;

/**
 * SMS Broadcast Receiver for Expense Tracker
 * Listens for incoming SMS and forwards transaction messages to React Native
 */
public class SMSReceiver extends BroadcastReceiver {
    private static final String TAG = "SMSReceiver";
    private static final String SMS_RECEIVED = "android.provider.Telephony.SMS_RECEIVED";

    @Override
    public void onReceive(Context context, Intent intent) {
        Log.d(TAG, "SMS Broadcast received");
        
        if (SMS_RECEIVED.equals(intent.getAction())) {
            Bundle bundle = intent.getExtras();
            if (bundle != null) {
                try {
                    Object[] pdus = (Object[]) bundle.get("pdus");
                    if (pdus != null) {
                        for (Object pdu : pdus) {
                            SmsMessage smsMessage = SmsMessage.createFromPdu((byte[]) pdu);
                            String messageBody = smsMessage.getMessageBody();
                            String phoneNumber = smsMessage.getOriginatingAddress();
                            long timestamp = smsMessage.getTimestampMillis();
                            
                            Log.d(TAG, "=== SMS Received ===");
                            Log.d(TAG, "From: " + phoneNumber);
                            Log.d(TAG, "Message: " + messageBody);
                            Log.d(TAG, "Time: " + timestamp);
                            
                            // Check if it's a transaction SMS (basic filter)
                            if (isTransactionSMS(messageBody)) {
                                Log.d(TAG, "Transaction SMS detected, sending to React Native");
                                sendSMSToReactNative(context, messageBody, phoneNumber, timestamp);
                            } else {
                                Log.d(TAG, "Not a transaction SMS, ignoring");
                            }
                        }
                    }
                } catch (Exception e) {
                    Log.e(TAG, "Error processing SMS", e);
                }
            }
        }
    }

    /**
     * Basic check if SMS contains transaction keywords
     */
    private boolean isTransactionSMS(String messageBody) {
        if (messageBody == null) return false;
        
        String lowerBody = messageBody.toLowerCase();
        
        // Check for transaction keywords
        String[] keywords = {
            "debited", "paid", "sent", "transaction", "spent",
            "withdrawn", "purchase", "payment", "upi", "transfer",
            "rs", "inr", "amount"
        };
        
        for (String keyword : keywords) {
            if (lowerBody.contains(keyword)) {
                return true;
            }
        }
        
        return false;
    }

    /**
     * Send SMS data to React Native JavaScript
     */
    private void sendSMSToReactNative(Context context, String message, String phoneNumber, long timestamp) {
        try {
            ReactApplication reactApplication = (ReactApplication) context.getApplicationContext();
            ReactInstanceManager reactInstanceManager = reactApplication.getReactNativeHost().getReactInstanceManager();
            ReactContext reactContext = reactInstanceManager.getCurrentReactContext();
            
            if (reactContext != null) {
                WritableMap params = Arguments.createMap();
                params.putString("body", message);
                params.putString("address", phoneNumber);
                params.putDouble("timestamp", (double) timestamp);
                
                reactContext
                    .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter.class)
                    .emit("onSMSReceived", params);
                    
                Log.d(TAG, "✅ SMS event sent to React Native successfully");
            } else {
                Log.w(TAG, "⚠️ React Context is null, cannot send SMS. App might not be running.");
            }
        } catch (Exception e) {
            Log.e(TAG, "❌ Error sending SMS to React Native", e);
        }
    }
}
