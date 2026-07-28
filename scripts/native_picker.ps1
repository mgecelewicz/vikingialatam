[CmdletBinding()]
param(
    [Parameter(Mandatory=$true)]
    [string]$Mode, # "files" or "folders"
    
    [string]$Title = "Seleccionar contenido"
)

$code = @"
using System;
using System.IO;
using System.Collections.Generic;
using System.Runtime.InteropServices;
using System.Threading;

namespace WindowsNativePickerV3 {
    [ComImport]
    [Guid("DC1C5A9C-E88A-4DDE-A5A1-60F82A20AEF7")]
    [ClassInterface(ClassInterfaceType.None)]
    public class FileOpenDialogRC { }

    [ComImport]
    [Guid("D57C7288-D4AD-4768-BE02-9D969532D960")]
    [InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
    public interface IFileOpenDialog {
        [PreserveSig] int Show(IntPtr parent);
        [PreserveSig] int SetFileTypes(uint cNames, IntPtr rgFilterSpec);
        [PreserveSig] int SetFileTypeIndex(uint iFileType);
        [PreserveSig] int GetFileTypeIndex(out uint piFileType);
        [PreserveSig] int Advise(IntPtr pfde, out uint pdwCookie);
        [PreserveSig] int Unadvise(uint dwCookie);
        [PreserveSig] int SetOptions(uint fos);
        [PreserveSig] int GetOptions(out uint pfos);
        [PreserveSig] int SetDefaultFolder(IntPtr psi);
        [PreserveSig] int SetFolder(IntPtr psi);
        [PreserveSig] int GetFolder(out IntPtr ppsi);
        [PreserveSig] int GetCurrentSelection(out IntPtr ppsi);
        [PreserveSig] int SetFileName([MarshalAs(UnmanagedType.LPWStr)] string pszName);
        [PreserveSig] int GetFileName([MarshalAs(UnmanagedType.LPWStr)] out string pszName);
        [PreserveSig] int SetTitle([MarshalAs(UnmanagedType.LPWStr)] string pszTitle);
        [PreserveSig] int SetOkButtonLabel([MarshalAs(UnmanagedType.LPWStr)] string pszText);
        [PreserveSig] int SetFileNameLabel([MarshalAs(UnmanagedType.LPWStr)] string pszLabel);
        [PreserveSig] int GetResult(out IntPtr ppsi);
        [PreserveSig] int AddPlace(IntPtr psi, uint fdap);
        [PreserveSig] int SetDefaultExtension([MarshalAs(UnmanagedType.LPWStr)] string pszDefaultExtension);
        [PreserveSig] int Close(int hr);
        [PreserveSig] int SetClientGuid(ref Guid guid);
        [PreserveSig] int ClearClientData();
        [PreserveSig] int SetFilter(IntPtr pFilter);
        [PreserveSig] int GetResults(out IntPtr pppenum);
    }

    [ComImport]
    [Guid("43826d1e-e718-42ee-bc55-a1e261c37bfe")]
    [InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
    public interface IShellItem {
        void BindToHandler(IntPtr pbc, ref Guid bhid, ref Guid riid, out IntPtr ppv);
        void GetParent(out IShellItem ppsi);
        void GetDisplayName(uint sigdnName, [MarshalAs(UnmanagedType.LPWStr)] out string ppszName);
        void GetAttributes(uint sfgaoMask, out uint psfgaoAttribs);
        void Compare(IShellItem psi, uint hint, out int piOrder);
    }

    [ComImport]
    [Guid("b63ea76d-1f85-456f-a19c-48159efa858b")]
    [InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
    public interface IShellItemArray {
        void BindToHandler(IntPtr pbc, ref Guid rbhid, ref Guid riid, out IntPtr ppvOut);
        void GetPropertyStore(int flags, ref Guid riid, out IntPtr ppv);
        void GetPropertyDescriptionList(ref IntPtr keyType, ref Guid riid, out IntPtr ppv);
        void GetAttributes(int AttribFlags, int sfgaoMask, out int psfgaoAttribs);
        void GetCount(out uint pdwNumItems);
        void GetItemAt(uint dwIndex, out IntPtr ppsi);
        void EnumItems(out IntPtr ppenumShellItems);
    }

    public class FolderFilePicker {
        public static string[] OpenPicker(bool isFolderMode, string title) {
            string[] selectedPaths = new string[0];
            
            Thread thread = new Thread(() => {
                try {
                    var dialog = (IFileOpenDialog)new FileOpenDialogRC();
                    
                    uint FOS_ALLOWMULTISELECT = 0x200;
                    uint FOS_FORCEFILESYSTEM = 0x40;
                    uint FOS_PICKFOLDERS = 0x20;

                    uint options = FOS_ALLOWMULTISELECT | FOS_FORCEFILESYSTEM;
                    if (isFolderMode) {
                        options |= FOS_PICKFOLDERS;
                    }

                    dialog.SetOptions(options);
                    if (!string.IsNullOrEmpty(title)) {
                        dialog.SetTitle(title);
                    }

                    int hr = dialog.Show(IntPtr.Zero);
                    if (hr != 0) {
                        selectedPaths = new string[0]; // Cancelled
                        return;
                    }

                    IntPtr pArray;
                    dialog.GetResults(out pArray);
                    if (pArray == IntPtr.Zero) return;

                    var array = (IShellItemArray)Marshal.GetObjectForIUnknown(pArray);
                    uint count;
                    array.GetCount(out count);

                    var list = new List<string>();
                    for (uint i = 0; i < count; i++) {
                        IntPtr pItem;
                        array.GetItemAt(i, out pItem);
                        if (pItem != IntPtr.Zero) {
                            var item = (IShellItem)Marshal.GetObjectForIUnknown(pItem);
                            string path;
                            item.GetDisplayName(0x80058000, out path); // SIGDN_FILESYSPATH
                            if (!string.IsNullOrEmpty(path)) {
                                list.Add(path);
                            }
                        }
                    }
                    selectedPaths = list.ToArray();
                } catch (Exception ex) {
                    selectedPaths = new string[] { "ERROR: " + ex.GetType().Name + ": " + ex.Message.Replace("\u00f3", "o").Replace("\u00e9", "e").Replace("\u00e1", "a").Replace("\u00ed", "i").Replace("\u00fa", "u") };
                }
            });

            thread.SetApartmentState(ApartmentState.STA);
            thread.Start();
            thread.Join();

            return selectedPaths;
        }
    }
}
"@

try {
    if (-not ([System.Management.Automation.PSTypeName]'WindowsNativePickerV3.FolderFilePicker').Type) {
        Add-Type -TypeDefinition $code -ErrorAction Stop
    }
} catch {
    # Class definition registered
}

$isFolder = ($Mode -eq "folders")
$results = [WindowsNativePickerV3.FolderFilePicker]::OpenPicker($isFolder, $Title)

$results | ConvertTo-Json -Compress
