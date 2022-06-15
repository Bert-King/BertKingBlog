
SharedPreferences(简称SP)是Android中很常用的数据存储方式，SP采用key-value（键值对）形式, 主要用于轻量级的数据存储, 尤其适合保存应用的配置参数, 但不建议使用SP 来存储大规模的数据, 可能会降低性能.

SP采用xml文件格式来保存数据, 该文件所在目录位于/data/data//shared_prefs/


![](https://files.mdnice.com/user/25731/c0fb5002-22fd-49f3-a3a2-90af872860ba.png)

SharedPerferences的基本结构：
```java
public interface SharedPerferences{
    ···
    public interface Editor{
        Editor putXXX(String key, XXX value);
        
        Editor remove(String key);
        
        Editor clear();
        
        boolean commit();
        
        void apply();
    }
    ···
    Map<String, ?> getAll();
    
    XXX getXXX(String key, XXX defValue);
    
    Set<String> getStringSet(String key, @Nullable Set<String> defValues);
     
    boolean contains(String key);
     
    Editor edit();
}
```
通过上面的代码我们可以看到SharePerferences和Editor都是接口，那么肯定有对应的实现类。

```java
final class SharedPreferencesImpl implements SharedPreferences {

   private final File mFile;
   private final File mBackupFile;
   private final int mMode;
   
   private Map<String, Object> mMap;

    SharedPreferencesImpl(File file, int mode) {
        mFile = file;
        mBackupFile = makeBackupFile(file);
        mMode = mode;
        mMap = null;
        startLoadFromDisk();
    }

     private void startLoadFromDisk() {
        synchronized (mLock) {
            mLoaded = false;
        }
        new Thread("SharedPreferencesImpl-load") {
            public void run() {
                loadFromDisk();
            }
        }.start();
    }

     private void loadFromDisk() {
          if (mFile.canRead()) {
                BufferedInputStream str = null;
                try {
                    str = new BufferedInputStream(
                            new FileInputStream(mFile), 16 * 1024);
                    map = (Map<String, Object>) XmlUtils.readMapXml(str);
                } catch (Exception e) {
                    Log.w(TAG, "Cannot read " + mFile.getAbsolutePath(), e);
                } finally {
                    IoUtils.closeQuietly(str);
                }
            }

            if (map != null) {
                mMap = map;
                } else {
                mMap = new HashMap<>();
            }
     }

     static File makeBackupFile(File prefsFile) {
        return new File(prefsFile.getPath() + ".bak");
    }

  // Return value from EditorImpl#commitToMemory()
  // 即EditorImpl的commitToMemory()方法的返回值。
    private static class MemoryCommitResult {
        // 这个是最后写入硬盘时的对象。
        final Map<String, Object> mapToWriteToDisk;
        
        // 注意这个CountDownLatch
        final CountDownLatch writtenToDiskLatch = new CountDownLatch(1);
        ....
        
        void setDiskWriteResult(boolean wasWritten, boolean result) {
                this.wasWritten = wasWritten;
                writeToDiskResult = result;
                // 调用countDown()方法。
                writtenToDiskLatch.countDown();
            }
        }

    public final class EditorImpl implements Editor {
            private final Object mEditorLock = new Object();
            
            // 值都是先保存在mModified这个HashMap里面。
            private final Map<String, Object> mModified = new HashMap<>();
            
            // 存值操作(这里以putString(）为例)
            @Override
            public Editor putString(String key, @Nullable String value) {
                synchronized (mEditorLock) {
                    mModified.put(key, value);
                    return this;
                }
            }
            ...
            
            @Override
            public void apply() {
            final MemoryCommitResult mcr = commitToMemory();
            ...
            }
            
            @Override
            public boolean commit() {
            final MemoryCommitResult mcr = commitToMemory();
            ...
            return mcr.writeToDiskResult;
            }
            
            private MemoryCommitResult commitToMemory() {
                ...
                return new MemoryCommitResult(memoryStateGeneration, keysCleared, keysModified,
                        listeners, mapToWriteToDisk);
            }
            
            private void notifyListeners(final MemoryCommitResult mcr) {
            ...

            }

    }

     private void enqueueDiskWrite(final MemoryCommitResult mcr,
                                  final Runnable postWriteRunnable) {
            ...
            // 写入文件
            writeToFile(mcr, isFromSyncCommit);

        QueuedWork.queue(writeToDiskRunnable, !isFromSyncCommit);
    }

     private void writeToFile(MemoryCommitResult mcr, boolean isFromSyncCommit) {
          boolean backupFileExists = mBackupFile.exists();

          FileOutputStream str = createFileOutputStream(mFile);

          XmlUtils.writeMapXml(mcr.mapToWriteToDisk, str);
          // Writing was successful, delete the backup file if there is one.
          mBackupFile.delete();
          mcr.setDiskWriteResult(true, true);
     }

      private static FileOutputStream createFileOutputStream(File file) {
        FileOutputStream str = null;
        try {
            str = new FileOutputStream(file);
        } catch (FileNotFoundException e) {
           ...
        }
        return str;
    }

}
```


```java
   public final class EditorImpl implements Editor {
   
    private MemoryCommitResult commitToMemory() {
         
            Map<String, Object> mapToWriteToDisk;

            synchronized (SharedPreferencesImpl.this.mLock) {
               
                if (mDiskWritesInFlight > 0) {
                    mMap = new HashMap<String, Object>(mMap);
                }
                mapToWriteToDisk = mMap;
                
                synchronized (mEditorLock) {
                    for (Map.Entry<String, Object> e : mModified.entrySet()) {
                        String k = e.getKey();
                        Object v = e.getValue();
                        mapToWriteToDisk.put(k, v);
                    }

                    mModified.clear();

                    if (changesMade) {
                        mCurrentMemoryStateGeneration++;
                    }
            }
            return new MemoryCommitResult(memoryStateGeneration, keysCleared, keysModified,
                    listeners, mapToWriteToDisk);
        }
        
        
        @Override
        public void apply() {
            final MemoryCommitResult mcr = commitToMemory();
            final Runnable awaitCommit = new Runnable() {
                    @Override
                    public void run() {
                        try {
                            mcr.writtenToDiskLatch.await();
                        } catch (InterruptedException ignored) {
                        }
                    }
                };

            QueuedWork.addFinisher(awaitCommit);

            Runnable postWriteRunnable = new Runnable() {
                    @Override
                    public void run() {
                        awaitCommit.run();
                        QueuedWork.removeFinisher(awaitCommit);
                    }
                };

            SharedPreferencesImpl.this.enqueueDiskWrite(mcr, postWriteRunnable);

            notifyListeners(mcr);
        }
        
         @Override
        public boolean commit() {
            
            MemoryCommitResult mcr = commitToMemory();

            SharedPreferencesImpl.this.enqueueDiskWrite(
                mcr, null /* sync write on this thread okay */);
            try {
                mcr.writtenToDiskLatch.await();
            } catch (InterruptedException e) {
                return false;
            } finally {
              ...
            }
            notifyListeners(mcr);
            return mcr.writeToDiskResult;
        }
    }
```

