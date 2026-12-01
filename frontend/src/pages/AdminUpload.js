import React from "react";
import { PageHeader } from "./shared";
import PastPaperAdminUpload from "./PastPaperAdminUpload";

export default function AdminUploadPage({ subject }) {
  return React.createElement(
    React.Fragment,
    null,
    React.createElement(PageHeader, {
      badge: "ADMIN",
      title: "Past Paper Upload",
      subtitle:
        "Choose the paper details, then upload the question paper and its matching markscheme for students.",
    }),
    React.createElement(PastPaperAdminUpload, {
      defaultSubject: subject,
      collapsible: false,
    }),
  );
}
