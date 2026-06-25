sap.ui.define([
	], function () {
		"use strict";

		return {
			/**
			 * Rounds the currency value to 2 digits
			 *
			 * @public
			 * @param {string} sValue value to be formatted
			 * @returns {string} formatted currency value with 2 digits
			 */
			currencyValue : function (sValue) {
				if (!sValue) {
					return "";
				}

				return parseFloat(sValue).toFixed(2);
			},

			/**
			 * Generates dynamic URL for GOS Attachment Stream
			 *
			 * @public
			 * @param {string} sUniqid GOS Document ID
			 * @returns {string} Full OData Stream URL
			 */
			getAttachmentUrl: function (sUniqid) {
				if (!sUniqid) {
					return "";
				}
				
				// Menarik base URL service odata secara dinamis (misal: /sap/opu/odata/sap/ZAPPROVAL_KASBON_SRV)
				var sServiceUrl = this.getView().getModel().sServiceUrl;
				
				// Mengembalikan URL full stream media resources menuju method GET_STREAM di backend ABAP
				return sServiceUrl + "/KasbonAttachmentsSet('" + sUniqid + "')/$value";
			}
		};

	}
);