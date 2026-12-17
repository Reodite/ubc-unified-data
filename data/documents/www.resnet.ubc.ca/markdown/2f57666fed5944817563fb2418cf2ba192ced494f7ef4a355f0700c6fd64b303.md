Microsoft Windows computers can restore from TeamShare Storage Service backups\. This allows you to restore from previous versions of file and folders that are within the backup retention period\.  
Backups are taken every 2 hours from 6:00 am to 6:00 pm **\(retained for 5 days\)** and at midnight **\(retained for 30 days\)**\.

To try to restore files to TeamShare, please follow the steps below\.

-   [Retrieving a previous version of a document](https://it.ubc.ca/services/web-servers-storage/teamshare-storage-service/restoring-files-windows#retrieve)
-   [Restoring a file or folder you have deleted](https://it.ubc.ca/services/web-servers-storage/teamshare-storage-service/restoring-files-windows#restore)

## Retrieving a Previous Version of a Document

1.  Open **This PC** from the Start menu or simply hold the W then hit the letter 'E' on your keyboard to Open Windows Explorer
2.  In Windows Explorer window click on *'This PC'* located on your left, then double\-click on the TeamShare drive to open it  
    [Image](https://it.ubc.ca/sites/default/files//TS_restore_001.png)
3.  In TeamShare find the file you want to restore  
    [Image](https://it.ubc.ca/sites/default/files//TS_restore_002.png)
4.  Right\-click on the document you want to restore and choose **Properties from the drop\-down menu**  
    [Image](https://it.ubc.ca/sites/default/files//TS_restore_003.png)
5.  In the **Properties** window, choose the *Previous Versions Tab*  
    [Image](https://it.ubc.ca/sites/default/files//TS_restore_004.png)

-   There may be one or more previous versions
-   The Shadow Copy feature gives you the choice to Open, Copy, or Restore files

Once you have found the file you wish to retrieve, you have the open to Open, Copy or Restore the file:

### Open

1.  To examine a particular version, select the version and click *Open*; the item will be opened as read\-only\.  
    [Image](https://it.ubc.ca/sites/default/files//TS_restore_005.png)

### Copy \(Recommended\)

1.  To save a copy of the older version in another location rather than overwrite your existing version, select it and click *Copy*  
    **[Image](https://it.ubc.ca/sites/default/files//TS_restore_006.png)**
2.  Find or create the folder you want to save the file in, then right click and select the *Paste* button

### Restore \(Not Recommended\)

This option will "roll back" the file/folder to its state at the date and time you selected\. You will lose all changes you have made subsequent to that date and time\.

1.  To overwrite the current copy of the file with the previous saved one, select the version you want to return to and click *Restore*
2.  You will get a warning message  
    [Image](https://it.ubc.ca/sites/default/files//TS_restore_007.png)
3.  Click *Restore*
4.  The current file will be overwritten by the restored version
5.  Click *OK*

## Restoring a File or Folder You Have Deleted

**Important**: Using the "Restore" option in this process will overwrite ***ALL*** the files in a given folder\. If you are only trying to restore certain files in a specific folder, use the [Copy function to copy the folder to a different location](https://it.ubc.ca/services/web-servers-storage/teamshare-storage-service/restoring-files-windows#copy-restore)\.  
**Remember that restoring files or folders in place removes the Shadow Copy backup\. You will not be able to revert to the version that was current before the restore\.**

1.  Open **This PC** from the Start menu or simply hold the W then hit the letter 'E' on your keyboard to Open Windows Explorer
2.  In Windows Explorer window click on *'This PC'* located on your left, then double\-click on the TeamShare drive to open it  
    [Image](https://it.ubc.ca/sites/default/files//TS_restore_008.png)
3.  In your TeamShare drive, find the folder containing the file\(s\) you want to restore  
    [Image](https://it.ubc.ca/sites/default/files//TS_restore_009.png)
4.  Right\-click on the folder and choose **Properties**  
    **[Image](https://it.ubc.ca/sites/default/files//TS_restore_010.png)**
5.  In the **Properties** window, choose the **Previous Version Tab**  
    [Image](https://it.ubc.ca/sites/default/files//TS_restore_011.png)
6.  Select the version you want, and:
    -   To view the content of the folder, click *Open*  
        [Image](https://it.ubc.ca/sites/default/files//TS_restore_012.png)
        1.  In the new Window you will be able to see the previous versions of your files and folders
        2.  You can select the file\(s\) or folder\(s\) that you want to copy and paste onto the same location or on a different location\.

**OR**

1.  To copy the older version of the folder to another spot, right click on the folder then select *Copy*  
    [Image](https://it.ubc.ca/sites/default/files//TS_restore_013.png)
2.  Then select a different location or folder to **Paste**\. The folder being restored will be copied as a subfolder of the destination you select
3.  To restore to an older version, click *Restore*\.
    -   Click *Yes* to accept the restoration and then click *OK* on the window that says the restoration is completed\.

**Important**: Using the "Restore" option in this process will overwrite ***ALL*** the files in a given folder\. If you are only trying to restore certain files in a specific folder, use the [Copy function to copy the folder to a different location](https://it.ubc.ca/services/web-servers-storage/teamshare-storage-service/restoring-files-windows#copy-restore)