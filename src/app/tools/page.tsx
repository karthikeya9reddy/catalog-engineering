import "../workspace-dashboard.css";
import { publicMetadata } from '../seo';
import {publicToolCount} from '../../components/tool-presentation';
import ToolDirectory from '../../components/ToolDirectory';

export const metadata = publicMetadata('/tools/', 'Free CSV, Excel & Product Catalog Tools', 'Find '+publicToolCount+' free browser-local tools to inspect CSV and XLSX, validate Shopify product CSV structure, find duplicate SKUs, check barcodes and compare supplier costs.');
export default function Page(){return <><header className="page-head directory-head"><h1>{publicToolCount} free tools.</h1><p className="lead">Local processing. No account required.</p></header><ToolDirectory/></>}
