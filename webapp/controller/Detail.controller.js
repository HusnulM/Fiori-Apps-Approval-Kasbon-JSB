/*global location */
sap.ui.define([
	"imip/co/id/approvalKasbon/controller/BaseController",
	"sap/ui/model/json/JSONModel",
	"sap/m/MessageToast",
	"imip/co/id/approvalKasbon/model/formatter"
], function(BaseController, JSONModel, MessageToast, formatter) {
	"use strict";

	return BaseController.extend("imip.co.id.approvalKasbon.controller.Detail", {

		formatter: formatter,

		/* =========================================================== */
		/* lifecycle methods                                           */
		/* =========================================================== */

		onInit: function() {
			// Model used to manipulate control states.
			var oViewModel = new JSONModel({
				busy: false,
				delay: 0,
				lineItemListTitle: this.getResourceBundle().getText("detailLineItemTableHeading")
			});

			this.getRouter().getRoute("object").attachPatternMatched(this._onObjectMatched, this);

			this.setModel(oViewModel, "detailView");

			this.getOwnerComponent().getModel().metadataLoaded().then(this._onMetadataLoaded.bind(this));
		},

		/* =========================================================== */
		/* event handlers                                              */
		/* =========================================================== */

		onShareEmailPress: function() {
			var oViewModel = this.getModel("detailView");

			sap.m.URLHelper.triggerEmail(
				null,
				oViewModel.getProperty("/shareSendEmailSubject"),
				oViewModel.getProperty("/shareSendEmailMessage")
			);
		},

		onApprove: function() {
			this._openRemarkDialog("APPROVE", "Konfirmasi Approval", "Berikan catatan untuk persetujuan Kasbon ini:");
			
			// var oView = this.getView();
			// var oViewModel = this.getModel("detailView");
			// var oODataModel = this.getOwnerComponent().getModel();

			// // Mengambil data binding context saat ini secara aman
			// var oContext = oView.getBindingContext();
			// if (!oContext) {
			// 	return;
			// }
			// var kasbonData = oContext.getObject();

			// var postData = {};
			// postData.Parkn = kasbonData.Parkn;
			// postData.Parky = kasbonData.Parky;
			// postData.Action = '01';

			// // Set screen busy biar user ga spam klik tombol approve
			// oViewModel.setProperty("/busy", true);

			// oODataModel.update("/KasbonHeaderSet('" + this._UniqID + "')", postData, {
			// 	success: function() {
			// 		oViewModel.setProperty("/busy", false);
			// 		MessageToast.show("Kasbon Approved: " + this._UniqID);

			// 		// Refresh element binding data detail & attachment secara real-time
			// 		oView.getElementBinding().refresh(true);
			// 		oODataModel.refresh(true);
			// 	}.bind(this),
			// 	error: function(oError) {
			// 		oViewModel.setProperty("/busy", false);
			// 		MessageToast.show("Approve Failed: " + this._UniqID);
			// 	}.bind(this)
			// });
		},

		onReject: function() {
			this._openRemarkDialog("REJECT", "Konfirmasi Reject", "Masukkan alasan penolakan Kasbon ini (Wajib):");
			
			// var oView = this.getView();
			// var oViewModel = this.getModel("detailView");
			// var oODataModel = this.getOwnerComponent().getModel();

			// var oContext = oView.getBindingContext();
			// if (!oContext) {
			// 	return;
			// }
			// var kasbonData = oContext.getObject();

			// var postData = {};
			// postData.Parkn = kasbonData.Parkn;
			// postData.Parky = kasbonData.Parky;
			// postData.Action = '04';

			// oViewModel.setProperty("/busy", true);

			// oODataModel.update("/KasbonHeaderSet('" + this._UniqID + "')", postData, {
			// 	success: function() {
			// 		oViewModel.setProperty("/busy", false);
			// 		MessageToast.show("Kasbon " + this._UniqID + " Rejected");

			// 		oView.getElementBinding().refresh(true);
			// 		oODataModel.refresh(true);
			// 	}.bind(this),
			// 	error: function(oError) {
			// 		oViewModel.setProperty("/busy", false);
			// 		MessageToast.show("Reject Failed: " + this._UniqID);
			// 	}.bind(this)
			// });
		},

		onListUpdateFinished: function(oEvent) {
			var sTitle,
				iTotalItems = oEvent.getParameter("total"),
				oViewModel = this.getModel("detailView");

			if (this.byId("lineItemsList").getBinding("items").isLengthFinal()) {
				if (iTotalItems) {
					sTitle = this.getResourceBundle().getText("detailLineItemTableHeadingCount", [iTotalItems]);
				} else {
					sTitle = this.getResourceBundle().getText("detailLineItemTableHeading");
				}
				oViewModel.setProperty("/lineItemListTitle", sTitle);
			}
		},

		/* =========================================================== */
		/* begin: internal methods                                     */
		/* =========================================================== */

		_onObjectMatched: function(oEvent) {
			var sObjectId = oEvent.getParameter("arguments").objectId;
			this._UniqID = sObjectId;
			this.getModel().metadataLoaded().then(function() {
				var sObjectPath = this.getModel().createKey("KasbonHeaderSet", {
					Uniqid: sObjectId
				});
				this._bindView("/" + sObjectPath);
			}.bind(this));
		},

		_bindView: function(sObjectPath) {
			var oViewModel = this.getModel("detailView");
			oViewModel.setProperty("/busy", false);

			this.getView().bindElement({
				path: sObjectPath,

				events: {
					change: this._onBindingChange.bind(this),
					dataRequested: function() {
						oViewModel.setProperty("/busy", true);
					},
					dataReceived: function() {
						oViewModel.setProperty("/busy", false);
					}
				}
			});
		},

		_onBindingChange: function() {
			var oView = this.getView(),
				oElementBinding = oView.getElementBinding();

			if (!oElementBinding.getBoundContext()) {
				this.getRouter().getTargets().display("detailObjectNotFound");
				this.getOwnerComponent().oListSelector.clearMasterListSelection();
				return;
			}

			var sPath = oElementBinding.getPath(),
				oResourceBundle = this.getResourceBundle(),
				oObject = oView.getModel().getObject(sPath),
				sObjectId = oObject.Uniqid,
				sObjectName = oObject.Parkn,
				oViewModel = this.getModel("detailView");

			this.getOwnerComponent().oListSelector.selectAListItem(sPath);

			oViewModel.setProperty("/shareSendEmailSubject",
				oResourceBundle.getText("shareSendEmailObjectSubject", [sObjectId]));
			oViewModel.setProperty("/shareSendEmailMessage",
				oResourceBundle.getText("shareSendEmailObjectMessage", [sObjectName, sObjectId, location.href]));
		},

		onAttachmentPress: function(oEvent) {
			var oItem = oEvent.getSource();
			var sUniqid = oItem.getDocumentId();
			var sFileName = oItem.getFileName(); // Mengambil nama file asli (misal: 3578329_E_20260525.PDF)
			var sMimeType = oItem.getMimeType();

			if (sUniqid) {
				var sServiceUrl = this.getView().getModel().sServiceUrl;
				var sDirectUrl = sServiceUrl + "/KasbonAttachmentsSet('" + sUniqid + "')/$value";

				// Set screen detail menjadi busy sebentar saat download
				this.getModel("detailView").setProperty("/busy", true);

				// Gunakan XMLHttpRequest dengan responseType blob agar biner file tidak korup
				var oXhr = new XMLHttpRequest();
				oXhr.open("GET", sDirectUrl, true);
				oXhr.responseType = "blob";

				oXhr.onload = function() {
					this.getModel("detailView").setProperty("/busy", false);

					if (oXhr.status === 200) {
						// Bungkus response biner murni menjadi Blob object sesuai MimeType-nya
						var oBlob = new Blob([oXhr.response], {
							type: sMimeType
						});
						var sBlobUrl = URL.createObjectURL(oBlob);

						// Buat elemen anchor bayangan di memory HTML untuk trigger download dengan custom name
						var oAnchor = document.createElement("a");
						oAnchor.href = sBlobUrl;
						oAnchor.target = "_blank";

						// INI KUNCINYA: Memaksa browser mendownload dengan nama file asli dari SAP!
						oAnchor.download = sFileName;

						document.body.appendChild(oAnchor);
						oAnchor.click();
						document.body.removeChild(oAnchor);

						// Clean up memory blob setelah digunakan
						URL.revokeObjectURL(sBlobUrl);
					} else {
						sap.m.MessageToast.show("Gagal mendownload file dari server");
					}
				}.bind(this);

				oXhr.onerror = function() {
					this.getModel("detailView").setProperty("/busy", false);
					sap.m.MessageToast.show("Koneksi error saat mengambil attachment");
				}.bind(this);

				oXhr.send();
			} else {
				sap.m.MessageToast.show("ID Attachment tidak ditemukan");
			}
		},

		onAttachmentPrevPress: function(oEvent) {
			var oItem = oEvent.getSource();
			var sUniqid = oItem.getDocumentId();
			var sFileName = oItem.getFileName();
			var sMimeType = oItem.getMimeType();

			if (!sUniqid) {
				sap.m.MessageToast.show("ID Attachment tidak ditemukan");
				return;
			}

			var sServiceUrl = this.getView().getModel().sServiceUrl;
			var sDirectUrl = sServiceUrl + "/KasbonAttachmentsSet('" + sUniqid + "')/$value";

			// 1. Munculkan busy indicator aplikasi saat mengambil data biner file
			this.getModel("detailView").setProperty("/busy", true);

			// 2. Fetch data biner murni via XHR murni (Menjaga keutuhan session SAP)
			var oXhr = new XMLHttpRequest();
			oXhr.open("GET", sDirectUrl, true);
			oXhr.responseType = "blob";

			oXhr.onload = function() {
				this.getModel("detailView").setProperty("/busy", false);

				if (oXhr.status === 200) {
					// Bersihkan Blob URL lama dari memori browser jika ada
					if (this._sCurrentBlobUrl) {
						URL.revokeObjectURL(this._sCurrentBlobUrl);
					}

					// 3. Ubah biner murni dari backend menjadi Object URL Lokal Browser
					var oBlob = new Blob([oXhr.response], {
						type: sMimeType
					});
					this._sCurrentBlobUrl = URL.createObjectURL(oBlob);

					// 4. Instansiasi fragment modal dialog gaya klasik (sinkronus)
					if (!this._oPreviewDialog) {
						this._oPreviewDialog = sap.ui.xmlfragment(this.getView().getId(), "imip.co.id.approvalKasbon.view.AttachmentPreview", this);
						this.getView().addDependent(this._oPreviewDialog);
					}

					var oNativePdfPreviewer = this.byId("nativePdfPreviewer");
					var oImagePreviewBox = this.byId("imagePreviewBox");
					var oImagePreviewer = this.byId("imagePreviewer");

					// Set title modal secara dinamis mengikuti nama file asli
					this._oPreviewDialog.setTitle("Preview - " + sFileName);

					// 5. Kondisional ngerender konten berdasarkan tipe berkas (MimeType)
					if (sMimeType === "application/pdf") {
						// Tampilkan HTML Previewer iframe, sembunyikan container gambar
						oNativePdfPreviewer.setVisible(true);
						oImagePreviewBox.setVisible(false);

						// Trik Sakti: Beri jeda waktu agar core:HTML selesai ngerender tag iframe-nya ke DOM
						setTimeout(function() {
							var oIframe = document.getElementById("pdfIframe");
							if (oIframe) {
								// SUNTIKKAN URL BLOB LANGSUNG KE NATIVE IFRAME BROWSER
								oIframe.src = this._sCurrentBlobUrl;
							}
						}.bind(this), 300);

					} else if (sMimeType.startsWith("image/")) {
						// // Sembunyikan iframe PDF, tampilkan container gambar
						// oNativePdfPreviewer.setVisible(false);
						// oImagePreviewBox.setVisible(true);

						// // Set source gambarnya pake URL Blob lokal
						// oImagePreviewer.setSrc(this._sCurrentBlobUrl);
						oNativePdfPreviewer.setVisible(false);
						oImagePreviewBox.setVisible(true);

						// RESET SKALA AWAL KE 50% BIAR PAS BARU BUKA IDEAL
						this._iCurrentImageScale = 50;
						oImagePreviewer.setWidth("50%");
						oImagePreviewer.setSrc(this._sCurrentBlobUrl);
					} else {
						// Kalau ekstensinya Excel/Word/Zip, langsung paksa download standard browser
						sap.m.URLHelper.redirect(sDirectUrl, true);
						return;
					}

					// 6. Buka Pop-up Modal Dialog
					this._oPreviewDialog.open();
				} else {
					sap.m.MessageToast.show("Gagal mengambil file dari server SAP");
				}
			}.bind(this);

			oXhr.onerror = function() {
				this.getModel("detailView").setProperty("/busy", false);
				sap.m.MessageToast.show("Koneksi error saat mengambil attachment");
			}.bind(this);

			oXhr.send();
		},

		onClosePreviewDialog: function() {
			if (this._oPreviewDialog) {
				this._oPreviewDialog.close();
			}

			// Trik Pembersihan: Kosongkan source iframe agar PDF lama tidak membekas pas buka file baru
			var oIframe = document.getElementById("pdfIframe");
			if (oIframe) {
				oIframe.src = "";
			}

			// Hapus Blob URL dari memori browser sesaat setelah dialog ditutup (Anti-Memory Leak)
			if (this._sCurrentBlobUrl) {
				URL.revokeObjectURL(this._sCurrentBlobUrl);
				this._sCurrentBlobUrl = null;
			}
		},

		onImageZoomIn: function() {
			var oImage = this.byId("imagePreviewer");
			if (oImage) {
				// Naikkan skala sebesar 15% setiap klik (Maksimal 150%)
				if (this._iCurrentImageScale < 150) {
					this._iCurrentImageScale += 15;
					oImage.setWidth(this._iCurrentImageScale + "%");
				}
			}
		},

		onImageZoomOut: function() {
			var oImage = this.byId("imagePreviewer");
			if (oImage) {
				// Turunkan skala sebesar 15% setiap klik (Minimal 20%)
				if (this._iCurrentImageScale > 20) {
					this._iCurrentImageScale -= 15;
					oImage.setWidth(this._iCurrentImageScale + "%");
				}
			}
		},

		onImageZoomReset: function() {
			var oImage = this.byId("imagePreviewer");
			if (oImage) {
				// Kembalikan ke ukuran ideal semula (50%)
				this._iCurrentImageScale = 50;
				oImage.setWidth("50%");
			}
		},

		_onMetadataLoaded: function() {
			var iOriginalViewBusyDelay = this.getView().getBusyIndicatorDelay(),
				oViewModel = this.getModel("detailView"),
				oLineItemTable = this.byId("lineItemsList"),
				iOriginalLineItemTableBusyDelay = oLineItemTable.getBusyIndicatorDelay();

			oViewModel.setProperty("/delay", 0);
			oViewModel.setProperty("/lineItemTableDelay", 0);

			oLineItemTable.attachEventOnce("updateFinished", function() {
				oViewModel.setProperty("/lineItemTableDelay", iOriginalLineItemTableBusyDelay);
			});

			oViewModel.setProperty("/busy", true);
			oViewModel.setProperty("/delay", iOriginalViewBusyDelay);
		},

		// 3. Fungsi internal untuk setup dan buka dialog
		_openRemarkDialog: function(sAction, sTitle, sSubHeader) {
			if (!this._oRemarkDialog) {
				this._oRemarkDialog = sap.ui.xmlfragment(this.getView().getId(), "imip.co.id.approvalKasbon.view.ApprovalRemark", this);
				this.getView().addDependent(this._oRemarkDialog);
			}

			// Simpan status aksi aktif ke variabel controller agar bisa dibaca saat klik 'Kirim'
			this._sCurrentAction = sAction;

			// Set text dialog secara dinamis sesuai tombol yang di-klik
			this._oRemarkDialog.setTitle(sTitle);
			this.byId("remarkDialogSubHeader").setText(sSubHeader);

			// Reset/kosongkan input text area setiap kali pop-up dibuka
			this.byId("approvalRemarkInput").setValue("");

			this._oRemarkDialog.open();
		},

		// 4. Fungsi tombol "Batal" di Pop-up
		onCancelRemarkDialog: function() {
			if (this._oRemarkDialog) {
				this._oRemarkDialog.close();
			}
		},

		// 5. KUNCI UTAMA: Fungsi tombol "Kirim" setelah mengisi remark
		onConfirmApprovalAction: function() {
			var sRemark = this.byId("approvalRemarkInput").getValue().trim();
    
		    // Validasi: Kalau REJECT, wajib isi alasan
		    if (this._sCurrentAction === "REJECT" && !sRemark) {
		        sap.m.MessageToast.show("Alasan penolakan wajib diisi!");
		        return;
		    }
		
		    // Tutup dialog
		    this._oRemarkDialog.close();
		
		    // Jalankan fungsi eksekusi update OData bawaan lo
		    // Cukup pass Action ('APPROVE'/'REJECT') dan string Remark-nya bro
		    this._executeApprovalBackend(this._sCurrentAction, sRemark);
			// var sRemark = this.byId("approvalRemarkInput").getValue().trim();

			// // Validasi: Kalau REJECT, wajib isi alasan bro, biar gak polosan
			// if (this._sCurrentAction === "REJECT" && !sRemark) {
			// 	sap.m.MessageToast.show("Alasan penolakan wajib diisi!");
			// 	return;
			// }

			// // Tutup dialog
			// this._oRemarkDialog.close();

			// // Jalankan loader busy indicator
			// this.getModel("detailView").setProperty("/busy", true);

			// // Ambil No Kasbon aktif (Parkn) dari context binding view saat ini
			// // var sParkn = this.getView().getBindingContext().getProperty("Parkn");

			// // Panggil fungsi eksekusi OData lo (misal via function import atau update entity)
			// this._executeApprovalBackend(this._sCurrentAction, sRemark);
		},

		// 6. Fungsi kirim data ke SAP Gateway Backend
		_executeApprovalBackend: function (sAction, sRemark) {
		    var oView = this.getView();
		    var oViewModel = this.getModel("detailView");
		    var oODataModel = this.getOwnerComponent().getModel();
		
		    // Mengambil data binding context saat ini secara aman
		    var oContext = oView.getBindingContext();
		    if (!oContext) {
		        oViewModel.setProperty("/busy", false);
		        return;
		    }
		    var kasbonData = oContext.getObject();
		
		    // Susun payload POST sesuai struktur update lo bro
		    var postData = {};
		    postData.Parkn  = kasbonData.Parkn;
		    postData.Parky  = kasbonData.Parky;
		    postData.IsApproved = (sAction === "APPROVE") ? "01" : "04";
		    
		    // Mapping Action kode: Approve = '01', Reject = '02'
		    postData.Action = (sAction === "APPROVE") ? "01" : "02";
		    
		    // Masukkan data remark dari dialog popup ke property payload lo (Misal: Zremark)
		    postData.ZappNote = sRemark; 
		
		    // Set screen busy biar user ga spam klik tombol approve
		    oViewModel.setProperty("/busy", true);
		
		    // Eksekusi update data ke SAP Backend
		    oODataModel.update("/KasbonHeaderSet('" + this._UniqID + "')", postData, {
		        success: function() {
		            oViewModel.setProperty("/busy", false);
		            
		            var sMsgType = (sAction === "APPROVE") ? "Approved" : "Rejected";
		            sap.m.MessageToast.show("Kasbon " + sMsgType + ": " + this._UniqID);
		
		            // Refresh element binding data detail & attachment secara real-time
		            oView.getElementBinding().refresh(true);
		            oODataModel.refresh(true);
		            
		            // Pulang ke master list atau refresh halaman jika dibutuhkan
		            // this.onNavBack(); 
		        }.bind(this),
		        error: function(oError) {
		            oViewModel.setProperty("/busy", false);
		            
		            var sMsgFail = (sAction === "APPROVE") ? "Approve Failed" : "Reject Failed";
		            sap.m.MessageToast.show(sMsgFail + ": " + this._UniqID);
		        }.bind(this)
		    });
		}
		// _executeApprovalBackend: function(sParkn, sAction, sRemark) {
		// 	var oODataModel = this.getOwnerComponent().getModel();

		// 	// Contoh payload standard SAP OData, sesuaikan dengan struktur property di entity/RFC lo ya bro!
		// 	var oPayload = {
		// 		"Parkn": sParkn,
		// 		"Action": sAction, // Isinya 'APPROVE' atau 'REJECT'
		// 		"Remark": sRemark // Isinya string catatan dari TextArea tadi
		// 	};

		// 	// CONTOH 1: Jika eksekusi via HTTP POST Function Import
		// 	oODataModel.callFunction("/ExecuteApproval", {
		// 		method: "POST",
		// 		urlParameters: oPayload,
		// 		success: function(oData, response) {
		// 			this.getModel("detailView").setProperty("/busy", false);
		// 			sap.m.MessageToast.show("Dokumen Kasbon berhasil di-" + sAction.toLowerCase());
		// 			this.onNavBack(); // Pulang ke halaman utama master list
		// 		}.bind(this),
		// 		error: function(oError) {
		// 			this.getModel("detailView").setProperty("/busy", false);
		// 			sap.m.MessageToast.show("Gagal memproses approval ke SAP Backend");
		// 		}.bind(this)
		// 	});

		// 	/* // CONTOH 2: Jika lo pake update data standard (OData PUT/MERGE) ke Entity Set
		// 	var sPath = "/KasbonHeaderSet('" + sParkn + "')";
		// 	oODataModel.update(sPath, oPayload, {
		// 	    success: function() { ... },
		// 	    error: function() { ... }
		// 	});
		// 	*/
		// }

	});
});